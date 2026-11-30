import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { Link } from 'expo-router';
import { ScrollView, StyleSheet, Text, TextInput } from 'react-native';
import RootLayout from '../app/_layout';
import Welcome from '../app/(auth)/welcome';
import Signup from '../app/(auth)/signup';
import Login from '../app/(auth)/login';
import CheckEmail from '../app/(auth)/check-email';
import PrivacyPolicy from '../app/(public)/privacy';
import ResetPassword from '../app/(public)/reset-password';
import TermsOfUse from '../app/(public)/terms';
import OfflineBanner from '../components/ui/OfflineBanner';
import { t } from '../i18n';
import { darkColors, lightColors } from '../theme/colors';

const mockSignUp = jest.fn();
const mockLogin = jest.fn();
const mockResetPassword = jest.fn();
const mockUpdatePassword = jest.fn();
const mockRouterReplace = jest.fn();
const mockVerifyOtp = jest.fn();
const mockGetSession = jest.fn();
const mockSessionValue = {
  signUp: mockSignUp,
  login: mockLogin,
  resetPassword: mockResetPassword,
  updatePassword: mockUpdatePassword,
  ready: false,
  isLoggedIn: false,
  onboardingStep: 0,
};
let mockThemeColors = darkColors;
let mockIsOnline = true;
let mockSearchParams: Record<string, string | string[]> = {};
let mockStackRoute: React.ComponentType | null = null;

jest.mock('expo-router', () => {
  const ReactModule = jest.requireActual('react');
  const LinkMock = ({ children }: { children: React.ReactNode }) => children;
  const StackMock = Object.assign(
    () => (mockStackRoute ? ReactModule.createElement(mockStackRoute) : null),
    { Screen: () => null },
  );

  return {
    Link: LinkMock,
    Stack: StackMock,
    router: { replace: (...args: unknown[]) => mockRouterReplace(...args) },
    useRouter: () => ({
      replace: (...args: unknown[]) => mockRouterReplace(...args),
      push: jest.fn(),
      back: jest.fn(),
    }),
    useSegments: () => ['(auth)'],
    usePathname: () => '/signup',
    useGlobalSearchParams: () => ({}),
    useLocalSearchParams: () => mockSearchParams,
  };
});

jest.mock('../lib/session', () => ({
  ONBOARDING_DONE: 3,
  SessionProvider: ({ children }: { children: React.ReactNode }) => children,
  useSession: () => mockSessionValue,
}));

jest.mock('../lib/supabase', () => ({
  supabase: {
    auth: {
      verifyOtp: (...args: unknown[]) => mockVerifyOtp(...args),
      getSession: (...args: unknown[]) => mockGetSession(...args),
      setSession: jest.fn(),
      resend: jest.fn(),
    },
  },
}));

jest.mock('../lib/useNetworkStatus', () => ({
  useNetworkStatus: () => ({ isOnline: mockIsOnline }),
}));

jest.mock('../theme/theme-context', () => ({
  ThemeProvider: ({ children }: { children: React.ReactNode }) => children,
  useTheme: () => ({ colors: mockThemeColors }),
}));

jest.mock('expo-font', () => ({
  useFonts: () => [true, null],
}));

jest.mock('@expo/vector-icons', () => ({
  MaterialCommunityIcons: () => null,
}));

function render(element: React.ReactElement): ReactTestRenderer {
  let renderer!: ReactTestRenderer;
  act(() => {
    renderer = create(element);
  });
  return renderer;
}

function textContent(value: unknown): string {
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) return value.map(textContent).join('');
  if (value && typeof value === 'object' && 'children' in value) {
    return textContent((value as { children?: unknown }).children);
  }
  return '';
}

function visibleText(renderer: ReactTestRenderer): string {
  return textContent(renderer.toJSON());
}

function findText(renderer: ReactTestRenderer, snippet: string) {
  const node = renderer.root
    .findAllByType(Text)
    .find((instance) => textContent(instance.props.children).includes(snippet));
  if (!node) throw new Error(`Could not find Text containing "${snippet}"`);
  return node;
}

function contrastRatio(foreground: string, background: string): number {
  function luminance(color: string): number {
    const components = color.match(/[0-9a-f]{2}/gi);
    if (!components || components.length !== 3) throw new Error(`Invalid color "${color}"`);

    const [red, green, blue] = components.map((component) => {
      const value = Number.parseInt(component, 16) / 255;
      return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    });

    return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  }

  const foregroundLuminance = luminance(foreground);
  const backgroundLuminance = luminance(background);
  return (
    (Math.max(foregroundLuminance, backgroundLuminance) + 0.05) /
    (Math.min(foregroundLuminance, backgroundLuminance) + 0.05)
  );
}

function findInput(renderer: ReactTestRenderer, label: string) {
  const input = renderer.root
    .findAllByType(TextInput)
    .find((instance) => instance.props.accessibilityLabel === label);
  if (!input) throw new Error(`Could not find TextInput with label "${label}"`);
  return input;
}

function findButton(renderer: ReactTestRenderer, label: string) {
  const button = renderer.root.findAllByProps({ accessibilityLabel: label })[0];
  if (!button) throw new Error(`Could not find Pressable with label "${label}"`);
  return button;
}

async function fillValidSignup(renderer: ReactTestRenderer) {
  await act(async () => {
    findInput(renderer, t('onboarding.name.label')).props.onChangeText('Alex Example');
    findInput(renderer, t('forgot.email.placeholder')).props.onChangeText('alex@example.com');
    findInput(renderer, t('login.password')).props.onChangeText('Abc def1');
  });
}

beforeEach(() => {
  mockSignUp.mockReset().mockResolvedValue(null);
  mockLogin.mockReset().mockResolvedValue(null);
  mockResetPassword.mockReset().mockResolvedValue(null);
  mockUpdatePassword.mockReset().mockResolvedValue(null);
  mockRouterReplace.mockReset();
  mockVerifyOtp.mockReset().mockResolvedValue({ error: null });
  mockGetSession.mockReset().mockResolvedValue({ data: { session: null }, error: null });
  mockIsOnline = true;
  mockThemeColors = darkColors;
  mockSearchParams = {};
  mockStackRoute = null;
});

describe('Welcome screen', () => {
  it('shows the consent links, credit and auth navigation without the tagline or duplicate Terms link', () => {
    const renderer = render(<Welcome />);
    const hrefs = renderer.root.findAllByType(Link).map((link) => link.props.href);
    const content = visibleText(renderer);

    expect(hrefs).toContain('/(auth)/signup');
    expect(hrefs).toContain('/(auth)/login');
    expect(hrefs.filter((href) => href === '/terms')).toHaveLength(1);
    expect(hrefs.filter((href) => href === '/privacy')).toHaveLength(1);
    expect(content).toContain(t('welcome.consent.prefix'));
    expect(content).toContain(t('welcome.consent.terms'));
    expect(content).toContain(t('welcome.consent.privacy'));
    expect(content).toContain(t('welcome.credit'));
    expect(content).not.toContain(t('welcome.subtitle'));
  });

  it('passes flattened button styles to Expo Router asChild links', () => {
    const renderer = render(<Welcome />);

    for (const label of [t('welcome.create_account'), t('welcome.login')]) {
      const button = renderer.root.findAllByProps({ accessibilityLabel: label })[0];
      expect(button).toBeDefined();
      expect(Array.isArray(button.props.style)).toBe(false);
    }
  });

  it('uses theme-aware legal-link colors that meet AA contrast in both themes', () => {
    const renderer = render(<Welcome />);
    const termsLink = renderer.root
      .findAllByType(Link)
      .find((link) => link.props.href === '/terms');
    const privacyLink = renderer.root
      .findAllByType(Link)
      .find((link) => link.props.href === '/privacy');

    if (!termsLink || !privacyLink) throw new Error('Expected Terms and Privacy links');
    expect(StyleSheet.flatten(termsLink.props.style).color).toBe(mockThemeColors.primary);
    expect(StyleSheet.flatten(privacyLink.props.style).color).toBe(mockThemeColors.primary);
    expect(contrastRatio(lightColors.primary, lightColors.background)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(darkColors.primary, darkColors.background)).toBeGreaterThanOrEqual(4.5);
  });
});

describe('Signup screen', () => {
  it('renders the three fields, four password checklist rows and keyboard progression', () => {
    const renderer = render(<Signup />);
    const inputs = renderer.root.findAllByType(TextInput);

    expect(inputs.map((input) => input.props.accessibilityLabel)).toEqual([
      t('onboarding.name.label'),
      t('forgot.email.placeholder'),
      t('login.password'),
    ]);
    expect(inputs.map((input) => input.props.returnKeyType)).toEqual(['next', 'next', 'go']);
    expect(inputs.every((input) => typeof input.props.onSubmitEditing === 'function')).toBe(true);

    for (const key of [
      'reset.req.length',
      'reset.req.letter',
      'reset.req.number',
      'reset.req.chars',
    ]) {
      expect(
        renderer.root
          .findAllByType(Text)
          .filter((node) => textContent(node.props.children).includes(t(key))),
      ).toHaveLength(1);
    }

    const hrefs = renderer.root.findAllByType(Link).map((link) => link.props.href);
    expect(hrefs).toContain('/(auth)/login');
    expect(hrefs).toContain('/terms');
    expect(hrefs).toContain('/privacy');
    expect(hrefs.filter((href) => href === '/terms')).toHaveLength(1);
  });

  it('toggles password visibility', () => {
    const renderer = render(<Signup />);
    const password = () => findInput(renderer, t('login.password'));

    expect(password().props.secureTextEntry).toBe(true);
    act(() => findButton(renderer, t('a11y.password.show')).props.onPress());
    expect(password().props.secureTextEntry).toBe(false);
    expect(findButton(renderer, t('a11y.password.hide'))).toBeDefined();
  });

  it('validates required fields before calling the auth layer', async () => {
    const renderer = render(<Signup />);

    await act(async () => {
      await findButton(renderer, t('signup.submit')).props.onPress();
    });

    expect(visibleText(renderer)).toContain(t('err.required'));
    expect(mockSignUp).not.toHaveBeenCalled();
  });

  it('uses the session signup API and routes keyboard submission to Check Email', async () => {
    const renderer = render(<Signup />);
    await fillValidSignup(renderer);

    await act(async () => {
      await findInput(renderer, t('login.password')).props.onSubmitEditing();
    });

    expect(mockSignUp).toHaveBeenCalledWith('alex@example.com', 'Abc def1', 'Alex Example');
    expect(mockRouterReplace).toHaveBeenCalledWith({
      pathname: '/(auth)/check-email',
      params: { email: 'alex@example.com' },
    });
  });

  it('shows loading state and prevents duplicate submissions', async () => {
    let resolveSignup!: (error: string | null) => void;
    mockSignUp.mockImplementation(
      () =>
        new Promise<string | null>((resolve) => {
          resolveSignup = resolve;
        }),
    );

    const renderer = render(<Signup />);
    await fillValidSignup(renderer);

    let request!: Promise<void>;
    await act(async () => {
      request = findButton(renderer, t('signup.submit')).props.onPress();
      await Promise.resolve();
    });

    expect(visibleText(renderer)).toContain(t('signup.loading'));
    expect(findButton(renderer, t('signup.submit')).props.accessibilityState).toMatchObject({
      busy: true,
      disabled: true,
    });

    await act(async () => {
      await findButton(renderer, t('signup.submit')).props.onPress();
    });
    expect(mockSignUp).toHaveBeenCalledTimes(1);

    await act(async () => {
      resolveSignup(null);
      await request;
    });
  });

  it('maps auth failures to a generic message instead of exposing account details', async () => {
    mockSignUp.mockResolvedValue('User already registered');
    const renderer = render(<Signup />);
    await fillValidSignup(renderer);

    await act(async () => {
      await findButton(renderer, t('signup.submit')).props.onPress();
    });

    expect(visibleText(renderer)).toContain(t('err.generic'));
    expect(visibleText(renderer)).not.toContain('User already registered');
    expect(mockRouterReplace).not.toHaveBeenCalled();
  });

  it('keeps submission disabled offline without rendering a duplicate banner', () => {
    mockIsOnline = false;
    const renderer = render(<Signup />);

    expect(visibleText(renderer)).not.toContain(t('info.offline'));
    expect(findButton(renderer, t('signup.submit')).props.disabled).toBe(true);
    expect(renderer.root.findAllByType(OfflineBanner)).toHaveLength(0);
    expect(mockSignUp).not.toHaveBeenCalled();
  });

  it('does not submit when connectivity returns until the user submits again', async () => {
    mockIsOnline = false;
    const renderer = render(<Signup />);
    await fillValidSignup(renderer);

    await act(async () => {
      await findInput(renderer, t('login.password')).props.onSubmitEditing();
    });
    expect(mockSignUp).not.toHaveBeenCalled();

    mockIsOnline = true;
    act(() => renderer.update(<Signup />));

    expect(findButton(renderer, t('signup.submit')).props.disabled).toBe(false);
    expect(mockSignUp).not.toHaveBeenCalled();

    await act(async () => {
      await findButton(renderer, t('signup.submit')).props.onPress();
    });
    expect(mockSignUp).toHaveBeenCalledTimes(1);
  });
});

describe('Global offline banner', () => {
  it.each([
    ['Signup', Signup],
    ['Login', Login],
    ['Check Email', CheckEmail],
    ['Reset Password', ResetPassword],
  ])('shows exactly one global banner on %s while offline', (_screen, Route) => {
    const shouldUseFakeTimers = Route === CheckEmail;

    if (shouldUseFakeTimers) {
      jest.useFakeTimers();
    }

    let renderer!: ReactTestRenderer;

    try {
      mockIsOnline = false;
      mockStackRoute = Route;

      renderer = render(<RootLayout />);

      expect(renderer.root.findAllByType(OfflineBanner)).toHaveLength(1);
      expect(visibleText(renderer).split(t('info.offline'))).toHaveLength(2);

      if (Route === Signup) {
        expect(findButton(renderer, t('signup.submit')).props.disabled).toBe(true);
      }
    } finally {
      if (renderer) {
        act(() => {
          renderer.unmount();
        });
      }

      if (shouldUseFakeTimers) {
        jest.clearAllTimers();
        jest.useRealTimers();
      }
    }
  });
});

describe('Terms and Privacy theme colors', () => {
  it.each([
    ['Light', lightColors],
    ['Dark', darkColors],
  ])('uses accessible %s theme colors without changing legal wording', (_mode, colors) => {
    mockThemeColors = colors;

    const terms = render(<TermsOfUse />);
    const termsScrollView = terms.root.findByType(ScrollView);
    expect(StyleSheet.flatten(termsScrollView.props.style).backgroundColor).toBe(colors.background);
    expect(StyleSheet.flatten(termsScrollView.props.contentContainerStyle).backgroundColor).toBe(
      colors.background,
    );
    expect(StyleSheet.flatten(findText(terms, 'WPT 201 - A Terms of Use').props.style).color).toBe(
      colors.text,
    );
    expect(StyleSheet.flatten(findText(terms, '1. Agreement to Terms').props.style).color).toBe(
      colors.text,
    );
    expect(
      StyleSheet.flatten(findText(terms, 'By creating an account or using WPT 201 - A').props.style)
        .color,
    ).toBe(colors.textSecondary);
    expect(
      visibleText(terms).includes(
        'By creating an account or using WPT 201 - A, you agree to these Terms of Use and our Privacy Policy. If you do not agree, please do not use the app.',
      ),
    ).toBe(true);
    expect(
      StyleSheet.flatten(
        terms.root.findAllByType(Link).find((link) => link.props.href === '/delete-account')?.props
          .style,
      ).color,
    ).toBe(colors.primary);
    expect(
      StyleSheet.flatten(findText(terms, 'These Terms of Use are a draft').props.style)
        .backgroundColor,
    ).toBe(colors.warningBackground);
    expect(
      StyleSheet.flatten(findText(terms, 'These Terms of Use are a draft').props.style).color,
    ).toBe(colors.text);

    const privacy = render(<PrivacyPolicy />);
    const privacyScrollView = privacy.root.findByType(ScrollView);
    expect(StyleSheet.flatten(privacyScrollView.props.style).backgroundColor).toBe(
      colors.background,
    );
    expect(StyleSheet.flatten(privacyScrollView.props.contentContainerStyle).backgroundColor).toBe(
      colors.background,
    );
    expect(
      StyleSheet.flatten(findText(privacy, 'WPT 201 - A Privacy Policy').props.style).color,
    ).toBe(colors.text);
    expect(
      StyleSheet.flatten(findText(privacy, '1. Information We Collect').props.style).color,
    ).toBe(colors.text);
    expect(
      StyleSheet.flatten(
        findText(privacy, 'This Privacy Policy explains what information').props.style,
      ).color,
    ).toBe(colors.textSecondary);
    expect(
      visibleText(privacy).includes(
        'This Privacy Policy explains what information WPT 201 - A collects, how it is stored, and how you can manage or delete your information.',
      ),
    ).toBe(true);
    expect(
      StyleSheet.flatten(
        privacy.root.findAllByType(Link).find((link) => link.props.href === '/delete-account')
          ?.props.style,
      ).color,
    ).toBe(colors.primary);

    expect(contrastRatio(colors.text, colors.background)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(colors.textSecondary, colors.background)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(colors.primary, colors.background)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(colors.text, colors.warningBackground)).toBeGreaterThanOrEqual(4.5);
  });
});

describe('Reset Password checklist', () => {
  it('keeps exactly three password requirement rows', async () => {
    mockSearchParams = { token_hash: 'local-only-test-token', type: 'recovery' };
    let renderer!: ReactTestRenderer;
    await act(async () => {
      renderer = create(<ResetPassword />);
      await Promise.resolve();
    });

    for (const key of ['reset.req.length', 'reset.req.letter', 'reset.req.number']) {
      expect(
        renderer.root
          .findAllByType(Text)
          .filter((node) => textContent(node.props.children).includes(t(key))),
      ).toHaveLength(1);
    }
    expect(
      renderer.root
        .findAllByType(Text)
        .filter((node) => textContent(node.props.children).includes(t('reset.req.chars'))),
    ).toHaveLength(0);
    expect(mockVerifyOtp).toHaveBeenCalledWith({
      token_hash: 'local-only-test-token',
      type: 'recovery',
    });
  });
});

describe('Terms and Privacy app name', () => {
  it.each([
    ['Privacy', <PrivacyPolicy key="privacy" />],
    ['Terms', <TermsOfUse key="terms" />],
  ])('%s uses the app.name translation', (_page, element) => {
    const content = visibleText(render(element));

    expect(content).toContain(t('app.name'));
    expect(content).not.toContain('about.appName');
  });
});
