import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { Link } from 'expo-router';
import { ScrollView, StyleSheet, Text, TextInput } from 'react-native';
import RootLayout from '../app/_layout';
import Welcome from '../app/(auth)/welcome';
import Signup from '../app/(auth)/signup';
import Login from '../app/(auth)/login';
import CheckEmail from '../app/(auth)/check-email';
import ForgotPassword from '../app/(auth)/forgot-password';
import PrivacyPolicy from '../app/(public)/privacy';
import ResetPassword from '../app/(public)/reset-password';
import TermsOfUse from '../app/(public)/terms';
import VerifyEmail from '../app/(public)/verify';
import OfflineBanner from '../components/ui/OfflineBanner';
import { VERIFY_REDIRECT_URL } from '../constants/urls';
import { t } from '../i18n';
import { darkColors, lightColors } from '../theme/colors';

const mockSignUp = jest.fn();
const mockLogin = jest.fn();
const mockResetPassword = jest.fn();
const mockUpdatePassword = jest.fn();
const mockRouterReplace = jest.fn();
const mockVerifyOtp = jest.fn();
const mockGetSession = jest.fn();
const mockSetSession = jest.fn();
const mockExchangeCodeForSession = jest.fn();
const mockResend = jest.fn();
const mockSessionValue = {
  signUp: mockSignUp,
  login: mockLogin,
  resetPassword: mockResetPassword,
  updatePassword: mockUpdatePassword,
  ready: false,
  isLoggedIn: false,
  onboardingStep: 0,
};
let mockSegments: string[] = ['(auth)'];
let mockPathname = '/signup';
let mockThemeColors = darkColors;
let mockResolvedMode: 'light' | 'dark' = 'dark';
let mockThemeReady = true;
let mockIsOnline = true;
let mockNetworkStatus: 'checking' | 'online' | 'offline' | 'unknown' | null = null;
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
    useSegments: () => mockSegments,
    usePathname: () => mockPathname,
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
      setSession: (...args: unknown[]) => mockSetSession(...args),
      exchangeCodeForSession: (...args: unknown[]) => mockExchangeCodeForSession(...args),
      resend: (...args: unknown[]) => mockResend(...args),
    },
  },
}));

jest.mock('../lib/useNetworkStatus', () => ({
  useNetworkStatus: () => ({
    isOnline: mockIsOnline,
    status: mockNetworkStatus ?? (mockIsOnline ? 'online' : 'offline'),
  }),
}));

jest.mock('../theme/theme-context', () => ({
  ThemeProvider: ({ children }: { children: React.ReactNode }) => children,
  useTheme: () => ({
    colors: mockThemeColors,
    resolvedMode: mockResolvedMode,
    isReady: mockThemeReady,
  }),
}));

jest.mock('expo-font', () => ({
  useFonts: () => [true, null],
}));

jest.mock('expo-splash-screen', () => ({
  preventAutoHideAsync: jest.fn().mockResolvedValue(undefined),
  hide: jest.fn(),
}));

jest.mock('expo-status-bar', () => {
  const ReactModule = jest.requireActual('react');
  return {
    StatusBar: (props: { style: string }) => ReactModule.createElement('StatusBar', props),
  };
});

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

function findPressableByText(renderer: ReactTestRenderer, label: string) {
  const button = renderer.root
    .findAll((node) => typeof node.props.onPress === 'function')
    .find((node) =>
      node
        .findAllByType(Text)
        .some((textNode) => textContent(textNode.props.children).includes(label)),
    );

  if (!button) throw new Error(`Could not find Pressable with text "${label}"`);
  return button;
}

function mockBrowserHref(href: string) {
  const originalWindowDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'window');
  const parsedUrl = new URL(href);
  const historyState = { routeKey: 'auth-callback' };
  const replaceState = jest.fn();

  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: {
      location: { href: parsedUrl.href, hash: parsedUrl.hash },
      history: { state: historyState, replaceState },
    },
  });

  return {
    replaceState,
    historyState,
    restore() {
      if (originalWindowDescriptor) {
        Object.defineProperty(globalThis, 'window', originalWindowDescriptor);
      } else {
        Reflect.deleteProperty(globalThis, 'window');
      }
    },
  };
}

async function fillValidSignup(renderer: ReactTestRenderer) {
  await act(async () => {
    findInput(renderer, t('onboarding.name.label')).props.onChangeText('Alex Example');
    findInput(renderer, t('forgot.email.placeholder')).props.onChangeText('  ALEX@Example.com  ');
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
  mockSetSession.mockReset().mockResolvedValue({ error: null });
  mockExchangeCodeForSession.mockReset().mockResolvedValue({ error: null });
  mockResend.mockReset().mockResolvedValue({ error: null });
  mockIsOnline = true;
  mockNetworkStatus = null;
  mockThemeColors = darkColors;
  mockResolvedMode = 'dark';
  mockThemeReady = true;
  mockSearchParams = {};
  mockStackRoute = null;
  mockSessionValue.ready = false;
  mockSessionValue.isLoggedIn = false;
  mockSessionValue.onboardingStep = 0;
  mockSegments = ['(auth)'];
  mockPathname = '/signup';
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

  it.each([
    ['Light', lightColors],
    ['Dark', darkColors],
  ] as const)(
    'uses theme-aware legal-link colors that meet AA contrast in %s mode',
    (_mode, colors) => {
      mockThemeColors = colors;
      const renderer = render(<Welcome />);
      const termsLink = renderer.root
        .findAllByType(Link)
        .find((link) => link.props.href === '/terms');
      const privacyLink = renderer.root
        .findAllByType(Link)
        .find((link) => link.props.href === '/privacy');

      if (!termsLink || !privacyLink) throw new Error('Expected Terms and Privacy links');
      expect(StyleSheet.flatten(termsLink.props.style).color).toBe(colors.primary);
      expect(StyleSheet.flatten(privacyLink.props.style).color).toBe(colors.primary);
      expect(contrastRatio(colors.primary, colors.background)).toBeGreaterThanOrEqual(4.5);
    },
  );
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
    expect(StyleSheet.flatten(inputs[2].props.style)).toMatchObject({ minWidth: 0 });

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

  it('routes a signup without a session to Check Email', async () => {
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
    expect(mockSessionValue.isLoggedIn).toBe(false);
  });

  it('routes to Check Email when successful signup establishes a session', async () => {
    mockSignUp.mockImplementation(async () => {
      mockSessionValue.isLoggedIn = true;
      return null;
    });

    const renderer = render(<Signup />);
    await fillValidSignup(renderer);

    await act(async () => {
      await findButton(renderer, t('signup.submit')).props.onPress();
    });

    expect(mockSessionValue.isLoggedIn).toBe(true);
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
    const errorMessage = renderer.root
      .findAllByType(Text)
      .find((node) => textContent(node.props.children).includes(t('err.generic')));
    expect(StyleSheet.flatten(errorMessage?.props.style)).toMatchObject({
      backgroundColor: mockThemeColors.errorBackground,
      color: mockThemeColors.error,
    });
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

describe('Login error theme', () => {
  it.each([
    ['Light', lightColors],
    ['Dark', darkColors],
  ])('uses the semantic error surface for expired sessions in %s mode', (_mode, colors) => {
    mockThemeColors = colors;
    mockSearchParams = { sessionExpired: '1' };

    const renderer = render(<Login />);
    const alert = renderer.root.findByProps({ accessibilityRole: 'alert' });

    expect(StyleSheet.flatten(alert.props.style)).toMatchObject({
      backgroundColor: colors.errorBackground,
      borderColor: colors.error,
    });
  });
});

describe('Root authentication guard', () => {
  it('holds auth redirects until theme storage is ready', () => {
    mockThemeReady = false;
    mockSessionValue.ready = true;

    const renderer = render(<RootLayout />);

    expect(renderer.toJSON()).toBeNull();
    expect(mockRouterReplace).not.toHaveBeenCalled();

    act(() => renderer.unmount());
  });

  it.each([
    ['light', 'dark'],
    ['dark', 'light'],
  ] as const)('sets the status bar for %s mode', (mode, expectedStyle) => {
    mockResolvedMode = mode;

    const renderer = render(<RootLayout />);

    expect(renderer.root.findAllByProps({ style: expectedStyle })).not.toHaveLength(0);

    act(() => renderer.unmount());
  });

  it.each([
    ['onboarding incomplete', 0],
    ['onboarding complete', 3],
  ])('keeps a signed-in user on Check Email when %s', (_state, onboardingStep) => {
    mockSessionValue.ready = true;
    mockSessionValue.isLoggedIn = true;
    mockSessionValue.onboardingStep = onboardingStep;
    mockSegments = ['(auth)', 'check-email'];
    mockPathname = '/check-email';

    const renderer = render(<RootLayout />);

    expect(mockRouterReplace).not.toHaveBeenCalled();

    act(() => renderer.unmount());
  });

  it('continues redirecting signed-in users away from other auth routes', () => {
    mockSessionValue.ready = true;
    mockSessionValue.isLoggedIn = true;
    mockSessionValue.onboardingStep = 0;
    mockSegments = ['(auth)', 'login'];
    mockPathname = '/login';

    const renderer = render(<RootLayout />);

    expect(mockRouterReplace).toHaveBeenCalledWith('/onboarding/name');

    act(() => renderer.unmount());
  });
});

describe('Check Email resend behavior', () => {
  function startCheckEmail() {
    mockSearchParams = { email: 'alex@example.com' };
    jest.useFakeTimers();
    return render(<CheckEmail />);
  }

  function finishCountdown() {
    for (let second = 0; second < 60; second += 1) {
      act(() => {
        jest.advanceTimersByTime(1000);
      });
    }
  }

  it('counts down, disables resend, and enables it after the countdown finishes', () => {
    const renderer = startCheckEmail();

    try {
      expect(visibleText(renderer)).toContain(t('checkemail.resend.countdown', { seconds: 60 }));
      expect(
        findPressableByText(renderer, t('checkemail.resend.countdown', { seconds: 60 })).props
          .disabled,
      ).toBe(true);

      act(() => {
        jest.advanceTimersByTime(1000);
      });

      expect(visibleText(renderer)).toContain(t('checkemail.resend.countdown', { seconds: 59 }));

      finishCountdown();

      expect(findPressableByText(renderer, t('action.resend_email')).props.disabled).toBe(false);
      expect(mockResend).not.toHaveBeenCalled();
    } finally {
      act(() => renderer.unmount());
      jest.clearAllTimers();
      jest.useRealTimers();
    }
  });

  it.each([
    ['offline', false, 'offline'],
    ['unknown connectivity', false, 'unknown'],
  ] as const)('disables resend while %s', (_case, isOnline, networkStatus) => {
    const renderer = startCheckEmail();

    try {
      mockIsOnline = isOnline;
      mockNetworkStatus = networkStatus;
      finishCountdown();
      act(() => renderer.update(<CheckEmail />));

      expect(findPressableByText(renderer, t('action.resend_email')).props.disabled).toBe(true);
      expect(mockResend).not.toHaveBeenCalled();
    } finally {
      act(() => renderer.unmount());
      jest.clearAllTimers();
      jest.useRealTimers();
    }
  });

  it('shows loading and prevents duplicate resend submissions', async () => {
    const renderer = startCheckEmail();
    let resolveResend!: (value: { error: null }) => void;
    mockResend.mockImplementation(
      () =>
        new Promise<{ error: null }>((resolve) => {
          resolveResend = resolve;
        }),
    );

    try {
      finishCountdown();

      await act(async () => {
        findPressableByText(renderer, t('action.resend_email')).props.onPress();
        await Promise.resolve();
      });

      expect(visibleText(renderer)).toContain(t('forgot.sending'));
      expect(findPressableByText(renderer, t('forgot.sending')).props.disabled).toBe(true);
      expect(mockResend).toHaveBeenCalledTimes(1);

      await act(async () => {
        await findPressableByText(renderer, t('forgot.sending')).props.onPress();
      });
      expect(mockResend).toHaveBeenCalledTimes(1);

      await act(async () => {
        resolveResend({ error: null });
        await Promise.resolve();
      });
    } finally {
      act(() => renderer.unmount());
      jest.clearAllTimers();
      jest.useRealTimers();
    }
  });

  it('shows successful resend feedback and restarts the countdown', async () => {
    const renderer = startCheckEmail();

    try {
      finishCountdown();

      await act(async () => {
        await findPressableByText(renderer, t('action.resend_email')).props.onPress();
      });

      expect(mockResend).toHaveBeenCalledWith({
        type: 'signup',
        email: 'alex@example.com',
        options: { emailRedirectTo: VERIFY_REDIRECT_URL },
      });
      expect(visibleText(renderer)).toContain(t('info.resend.sent'));
      expect(visibleText(renderer)).toContain(t('checkemail.resend.countdown', { seconds: 60 }));
    } finally {
      act(() => renderer.unmount());
      jest.clearAllTimers();
      jest.useRealTimers();
    }
  });

  it('shows generic feedback for returned resend errors', async () => {
    const renderer = startCheckEmail();
    mockResend.mockResolvedValue({ error: { message: 'Private auth detail' } });

    try {
      finishCountdown();

      await act(async () => {
        await findPressableByText(renderer, t('action.resend_email')).props.onPress();
      });

      expect(visibleText(renderer)).toContain(t('err.generic'));
      expect(visibleText(renderer)).not.toContain('Private auth detail');
    } finally {
      act(() => renderer.unmount());
      jest.clearAllTimers();
      jest.useRealTimers();
    }
  });

  it('shows generic feedback for thrown resend errors', async () => {
    const renderer = startCheckEmail();
    mockResend.mockRejectedValue(new Error('Private thrown detail'));

    try {
      finishCountdown();

      await act(async () => {
        await findPressableByText(renderer, t('action.resend_email')).props.onPress();
      });

      expect(visibleText(renderer)).toContain(t('err.generic'));
      expect(visibleText(renderer)).not.toContain('Private thrown detail');
    } finally {
      act(() => renderer.unmount());
      jest.clearAllTimers();
      jest.useRealTimers();
    }
  });

  it('provides different-email and login back/navigation links', () => {
    const renderer = startCheckEmail();

    try {
      const links = renderer.root.findAllByType(Link).map((link) => link.props.href);
      expect(links).toContain('/(auth)/signup');
      expect(links).toContain('/(auth)/login');
    } finally {
      act(() => renderer.unmount());
      jest.clearAllTimers();
      jest.useRealTimers();
    }
  });

  it('displays the registered email address', () => {
    const renderer = startCheckEmail();

    try {
      expect(visibleText(renderer)).toContain('alex@example.com');
    } finally {
      act(() => renderer.unmount());
      jest.clearAllTimers();
      jest.useRealTimers();
    }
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

  it('explains unavailable connectivity and keeps auth submission blocked', () => {
    mockIsOnline = false;
    mockNetworkStatus = 'unknown';
    mockStackRoute = Signup;

    const renderer = render(<RootLayout />);

    expect(renderer.root.findAllByType(OfflineBanner)).toHaveLength(1);
    expect(visibleText(renderer)).toContain(t('info.network.unavailable'));
    expect(visibleText(renderer)).not.toContain(t('info.offline'));
    expect(findButton(renderer, t('signup.submit')).props.disabled).toBe(true);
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

describe('Forgot Password', () => {
  it('rejects an invalid email without calling the auth layer', async () => {
    const renderer = render(<ForgotPassword />);

    await act(async () => {
      findInput(renderer, t('forgot.email.placeholder')).props.onChangeText('invalid-email');
    });

    await act(async () => {
      findPressableByText(renderer, t('forgot.submit')).props.onPress();
    });

    expect(mockResetPassword).not.toHaveBeenCalled();
    expect(visibleText(renderer)).toContain(t('err.email.invalid'));
    const errorMessage = renderer.root
      .findAllByType(Text)
      .find((node) => textContent(node.props.children).includes(t('err.email.invalid')));
    expect(StyleSheet.flatten(errorMessage?.props.style)).toMatchObject({
      backgroundColor: mockThemeColors.errorBackground,
      color: mockThemeColors.error,
    });
  });

  it('rejects an email longer than 254 characters', async () => {
    const renderer = render(<ForgotPassword />);

    await act(async () => {
      findInput(renderer, t('forgot.email.placeholder')).props.onChangeText(
        `${'a'.repeat(243)}@example.com`,
      );
    });

    await act(async () => {
      findPressableByText(renderer, t('forgot.submit')).props.onPress();
    });

    expect(mockResetPassword).not.toHaveBeenCalled();
    expect(visibleText(renderer)).toContain(t('err.email.invalid'));
  });

  it('normalizes the email and shows the generic confirmation message', async () => {
    const renderer = render(<ForgotPassword />);

    await act(async () => {
      findInput(renderer, t('forgot.email.placeholder')).props.onChangeText('  TEST@Example.com  ');
    });

    await act(async () => {
      findPressableByText(renderer, t('forgot.submit')).props.onPress();
    });

    expect(mockResetPassword).toHaveBeenCalledTimes(1);
    expect(mockResetPassword).toHaveBeenCalledWith('test@example.com');
    expect(visibleText(renderer)).toContain(t('info.reset.sent'));
    const confirmation = renderer.root
      .findAllByType(Text)
      .find((node) => textContent(node.props.children).includes(t('info.reset.sent')));
    expect(confirmation?.props).toMatchObject({
      accessibilityRole: 'alert',
      accessibilityLiveRegion: 'polite',
    });
  });

  it('keeps the confirmation generic when the auth layer returns an error', async () => {
    mockResetPassword.mockResolvedValue('Unable to send reset email');

    const renderer = render(<ForgotPassword />);

    await act(async () => {
      findInput(renderer, t('forgot.email.placeholder')).props.onChangeText('test@example.com');
    });

    await act(async () => {
      findPressableByText(renderer, t('forgot.submit')).props.onPress();
    });

    expect(visibleText(renderer)).toContain(t('info.reset.sent'));
    expect(visibleText(renderer)).not.toContain('Unable to send reset email');
  });

  it.each([
    ['offline', 'offline'],
    ['connectivity is unknown', 'unknown'],
  ] as const)('does not submit while %s', async (_condition, networkStatus) => {
    mockIsOnline = false;
    mockNetworkStatus = networkStatus;
    const renderer = render(<ForgotPassword />);

    await act(async () => {
      findInput(renderer, t('forgot.email.placeholder')).props.onChangeText('test@example.com');
    });

    expect(findPressableByText(renderer, t('forgot.submit')).props.disabled).toBe(true);
    expect(mockResetPassword).not.toHaveBeenCalled();
  });

  it('keeps the confirmation generic when the auth layer throws', async () => {
    mockResetPassword.mockRejectedValue(new Error('Private reset detail'));
    const renderer = render(<ForgotPassword />);

    await act(async () => {
      findInput(renderer, t('forgot.email.placeholder')).props.onChangeText('test@example.com');
    });

    await act(async () => {
      await findPressableByText(renderer, t('forgot.submit')).props.onPress();
    });

    expect(visibleText(renderer)).toContain(t('info.reset.sent'));
    expect(visibleText(renderer)).not.toContain('Private reset detail');
  });

  it('shows loading and prevents duplicate reset requests', async () => {
    let resolveReset!: (error: string | null) => void;
    mockResetPassword.mockImplementation(
      () =>
        new Promise<string | null>((resolve) => {
          resolveReset = resolve;
        }),
    );

    const renderer = render(<ForgotPassword />);

    await act(async () => {
      findInput(renderer, t('forgot.email.placeholder')).props.onChangeText('test@example.com');
    });

    let request!: Promise<void>;
    await act(async () => {
      request = findPressableByText(renderer, t('forgot.submit')).props.onPress();
      await Promise.resolve();
    });

    expect(visibleText(renderer)).toContain(t('forgot.sending'));
    const sendingButton = findPressableByText(renderer, t('forgot.sending'));
    expect(sendingButton.props.disabled).toBe(true);
    expect(sendingButton.props.accessibilityState).toEqual({ disabled: true, busy: true });

    await act(async () => {
      await findPressableByText(renderer, t('forgot.sending')).props.onPress();
    });
    expect(mockResetPassword).toHaveBeenCalledTimes(1);

    await act(async () => {
      resolveReset(null);
      await request;
    });
  });
});

describe('Reset Password flow', () => {
  it('labels the recovery-link checking indicator for assistive technology', async () => {
    mockSearchParams = {
      token_hash: 'local-only-test-token',
      type: 'recovery',
    };
    mockVerifyOtp.mockImplementation(() => new Promise(() => {}));

    let renderer!: ReactTestRenderer;
    await act(async () => {
      renderer = create(<ResetPassword />);
      await Promise.resolve();
    });

    expect(renderer.root.findByProps({ accessibilityLabel: t('reset.checking') })).toBeDefined();
    await act(async () => {
      renderer.unmount();
    });
  });

  it('does not accept an ordinary existing session as recovery proof', async () => {
    mockGetSession.mockResolvedValue({
      data: { session: { user: { id: 'existing-session-user' } } },
      error: null,
    });

    let renderer!: ReactTestRenderer;
    await act(async () => {
      renderer = create(<ResetPassword />);
      await Promise.resolve();
    });

    expect(visibleText(renderer)).toContain(t('info.link.expired'));
    expect(mockGetSession).not.toHaveBeenCalled();
    expect(mockVerifyOtp).not.toHaveBeenCalled();
    expect(mockUpdatePassword).not.toHaveBeenCalled();
  });

  it('does not treat a PKCE code as recovery in the implicit-flow client configuration', async () => {
    mockSearchParams = { code: 'local-only-test-code' };

    let renderer!: ReactTestRenderer;
    await act(async () => {
      renderer = create(<ResetPassword />);
      await Promise.resolve();
    });

    expect(visibleText(renderer)).toContain(t('info.link.expired'));
    expect(mockExchangeCodeForSession).not.toHaveBeenCalled();
    expect(mockUpdatePassword).not.toHaveBeenCalled();
  });

  it('accepts hash tokens only when the recovery type is present', async () => {
    const browser = mockBrowserHref(
      'https://example.test/reset-password?keep=yes#access_token=local-only-access-token&refresh_token=local-only-refresh-token&type=recovery',
    );

    try {
      let renderer!: ReactTestRenderer;
      await act(async () => {
        renderer = create(<ResetPassword />);
        await Promise.resolve();
      });

      expect(mockSetSession).toHaveBeenCalledWith({
        access_token: 'local-only-access-token',
        refresh_token: 'local-only-refresh-token',
      });
      expect(findInput(renderer, t('reset.new_password'))).toBeDefined();
      expect(mockVerifyOtp).not.toHaveBeenCalled();
      expect(browser.replaceState).toHaveBeenCalledWith(
        browser.historyState,
        '',
        '/reset-password?keep=yes',
      );
    } finally {
      browser.restore();
    }
  });

  it('rejects a failed recovery hash session without exposing provider details', async () => {
    mockSetSession.mockResolvedValue({ error: { message: 'Private session detail' } });
    const browser = mockBrowserHref(
      'https://example.test/reset-password#access_token=local-only-access-token&refresh_token=local-only-refresh-token&type=recovery',
    );

    try {
      let renderer!: ReactTestRenderer;
      await act(async () => {
        renderer = create(<ResetPassword />);
        await Promise.resolve();
      });

      expect(visibleText(renderer)).toContain(t('info.link.expired'));
      expect(visibleText(renderer)).not.toContain('Private session detail');
      expect(renderer.root.findAllByType(TextInput)).toHaveLength(0);
    } finally {
      browser.restore();
    }
  });

  it('removes recovery query credentials before verifying the token hash', async () => {
    mockSearchParams = {
      token_hash: 'local-only-test-token',
      type: 'recovery',
    };
    const browser = mockBrowserHref(
      'https://example.test/reset-password?token_hash=local-only-test-token&type=recovery&keep=yes',
    );
    mockVerifyOtp.mockImplementation(async () => {
      expect(browser.replaceState).toHaveBeenCalledWith(
        browser.historyState,
        '',
        '/reset-password?keep=yes',
      );
      return { error: null };
    });

    try {
      let renderer!: ReactTestRenderer;
      await act(async () => {
        renderer = create(<ResetPassword />);
        await Promise.resolve();
      });

      expect(findInput(renderer, t('reset.new_password'))).toBeDefined();
      expect(mockVerifyOtp).toHaveBeenCalledWith({
        token_hash: 'local-only-test-token',
        type: 'recovery',
      });
    } finally {
      browser.restore();
    }
  });

  it('rejects a token that is not explicitly for recovery', async () => {
    mockSearchParams = {
      token_hash: 'local-only-test-token',
      type: 'signup',
    };

    let renderer!: ReactTestRenderer;
    await act(async () => {
      renderer = create(<ResetPassword />);
      await Promise.resolve();
    });

    expect(visibleText(renderer)).toContain(t('info.link.expired'));
    expect(mockVerifyOtp).not.toHaveBeenCalled();
    expect(mockUpdatePassword).not.toHaveBeenCalled();
  });

  it('handles an expired recovery link and offers a new link', async () => {
    mockSearchParams = { error: 'access_denied' };

    let renderer!: ReactTestRenderer;
    await act(async () => {
      renderer = create(<ResetPassword />);
      await Promise.resolve();
    });

    expect(visibleText(renderer)).toContain(t('info.link.expired'));
    expect(findButton(renderer, t('reset.request_new'))).toBeTruthy();
    expect(mockVerifyOtp).not.toHaveBeenCalled();
  });

  it('prevents password update when confirmation does not match', async () => {
    mockSearchParams = {
      token_hash: 'local-only-test-token',
      type: 'recovery',
    };

    let renderer!: ReactTestRenderer;
    await act(async () => {
      renderer = create(<ResetPassword />);
      await Promise.resolve();
    });

    await act(async () => {
      findInput(renderer, t('reset.new_password')).props.onChangeText('Abcdefg1');
      findInput(renderer, t('reset.confirm_password')).props.onChangeText('Different1');
    });

    await act(async () => {
      findPressableByText(renderer, t('reset.update')).props.onPress();
    });

    expect(visibleText(renderer)).toContain(t('err.password.mismatch'));
    expect(mockUpdatePassword).not.toHaveBeenCalled();
    expect(mockRouterReplace).not.toHaveBeenCalled();
  });

  it('prevents password update when the password does not meet policy', async () => {
    mockSearchParams = {
      token_hash: 'local-only-test-token',
      type: 'recovery',
    };

    let renderer!: ReactTestRenderer;
    await act(async () => {
      renderer = create(<ResetPassword />);
      await Promise.resolve();
    });

    await act(async () => {
      findInput(renderer, t('reset.new_password')).props.onChangeText('Abc1');
      findInput(renderer, t('reset.confirm_password')).props.onChangeText('Abc1');
    });

    await act(async () => {
      await findPressableByText(renderer, t('reset.update')).props.onPress();
    });

    expect(visibleText(renderer)).toContain(t('err.password.rule'));
    expect(mockUpdatePassword).not.toHaveBeenCalled();
    expect(mockRouterReplace).not.toHaveBeenCalled();
  });

  it('shows the allowed-character rule when a password contains a non-ASCII character', async () => {
    mockSearchParams = {
      token_hash: 'local-only-test-token',
      type: 'recovery',
    };

    let renderer!: ReactTestRenderer;
    await act(async () => {
      renderer = create(<ResetPassword />);
      await Promise.resolve();
    });

    await act(async () => {
      findInput(renderer, t('reset.new_password')).props.onChangeText('Abcdefg1é');
      findInput(renderer, t('reset.confirm_password')).props.onChangeText('Abcdefg1é');
    });

    const charactersRequirement = findText(renderer, t('reset.req.chars'));
    expect(textContent(charactersRequirement.props.children)).toContain('\u25CB');

    await act(async () => {
      await findPressableByText(renderer, t('reset.update')).props.onPress();
    });

    expect(visibleText(renderer)).toContain(t('err.password.rule'));
    expect(mockUpdatePassword).not.toHaveBeenCalled();
  });

  it.each([
    ['offline', 'offline'],
    ['connectivity is unknown', 'unknown'],
  ] as const)('keeps password update disabled while %s', async (_condition, networkStatus) => {
    mockIsOnline = false;
    mockNetworkStatus = networkStatus;
    mockSearchParams = {
      token_hash: 'local-only-test-token',
      type: 'recovery',
    };

    let renderer!: ReactTestRenderer;
    await act(async () => {
      renderer = create(<ResetPassword />);
      await Promise.resolve();
    });

    expect(findPressableByText(renderer, t('reset.update')).props.disabled).toBe(true);
    expect(mockUpdatePassword).not.toHaveBeenCalled();
  });

  it('shows loading and prevents duplicate password updates', async () => {
    let resolveUpdate!: (error: string | null) => void;
    mockUpdatePassword.mockImplementation(
      () =>
        new Promise<string | null>((resolve) => {
          resolveUpdate = resolve;
        }),
    );
    mockSearchParams = {
      token_hash: 'local-only-test-token',
      type: 'recovery',
    };

    let renderer!: ReactTestRenderer;
    await act(async () => {
      renderer = create(<ResetPassword />);
      await Promise.resolve();
    });

    await act(async () => {
      findInput(renderer, t('reset.new_password')).props.onChangeText('Abcdefg1');
      findInput(renderer, t('reset.confirm_password')).props.onChangeText('Abcdefg1');
    });

    let request!: Promise<void>;
    await act(async () => {
      request = findPressableByText(renderer, t('reset.update')).props.onPress();
      await Promise.resolve();
    });

    const updatingButton = findPressableByText(renderer, t('reset.updating'));
    expect(updatingButton.props.accessibilityState).toEqual({ disabled: true, busy: true });

    await act(async () => {
      await updatingButton.props.onPress();
    });
    expect(mockUpdatePassword).toHaveBeenCalledTimes(1);

    await act(async () => {
      resolveUpdate(null);
      await request;
    });
  });

  it('updates the password and navigates home after valid recovery', async () => {
    mockSearchParams = {
      token_hash: 'local-only-test-token',
      type: 'recovery',
    };

    let renderer!: ReactTestRenderer;
    await act(async () => {
      renderer = create(<ResetPassword />);
      await Promise.resolve();
    });

    await act(async () => {
      findInput(renderer, t('reset.new_password')).props.onChangeText('Abcdefg1');
      findInput(renderer, t('reset.confirm_password')).props.onChangeText('Abcdefg1');
    });

    await act(async () => {
      findPressableByText(renderer, t('reset.update')).props.onPress();
    });

    expect(mockVerifyOtp).toHaveBeenCalledWith({
      token_hash: 'local-only-test-token',
      type: 'recovery',
    });
    expect(mockUpdatePassword).toHaveBeenCalledWith('Abcdefg1');
    expect(mockRouterReplace).toHaveBeenCalledWith('/');
  });

  it.each(['returned', 'thrown'])(
    'shows safe feedback when password update fails with a %s error',
    async (failureKind) => {
      if (failureKind === 'returned') {
        mockUpdatePassword.mockResolvedValue('Private password update detail');
      } else {
        mockUpdatePassword.mockRejectedValue(new Error('Private password update detail'));
      }
      mockSearchParams = {
        token_hash: 'local-only-test-token',
        type: 'recovery',
      };

      let renderer!: ReactTestRenderer;
      await act(async () => {
        renderer = create(<ResetPassword />);
        await Promise.resolve();
      });

      await act(async () => {
        findInput(renderer, t('reset.new_password')).props.onChangeText('Abcdefg1');
        findInput(renderer, t('reset.confirm_password')).props.onChangeText('Abcdefg1');
      });

      await act(async () => {
        await findPressableByText(renderer, t('reset.update')).props.onPress();
      });

      expect(visibleText(renderer)).toContain(t('err.generic'));
      expect(visibleText(renderer)).not.toContain('Private password update detail');
      expect(mockRouterReplace).not.toHaveBeenCalled();
    },
  );
});
describe('Reset Password verification errors', () => {
  it('handles an unexpected recovery verification failure', async () => {
    mockSearchParams = {
      token_hash: 'local-only-test-token',
      type: 'recovery',
    };
    mockVerifyOtp.mockRejectedValueOnce(new Error('Temporary verification failure'));

    let renderer!: ReactTestRenderer;
    await act(async () => {
      renderer = create(<ResetPassword />);
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(visibleText(renderer)).toContain(t('info.link.expired'));
    expect(findButton(renderer, t('reset.request_new'))).toBeTruthy();
    const errorMessage = renderer.root
      .findAllByType(Text)
      .find((node) => textContent(node.props.children).includes(t('info.link.expired')));
    expect(StyleSheet.flatten(errorMessage?.props.style)).toMatchObject({
      backgroundColor: mockThemeColors.errorBackground,
      color: mockThemeColors.error,
    });
    expect(mockUpdatePassword).not.toHaveBeenCalled();
  });
});
describe('Reset Password checklist', () => {
  it('shows all four enforced password requirement rows', async () => {
    mockSearchParams = { token_hash: 'local-only-test-token', type: 'recovery' };
    let renderer!: ReactTestRenderer;
    await act(async () => {
      renderer = create(<ResetPassword />);
      await Promise.resolve();
    });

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
    expect(mockVerifyOtp).toHaveBeenCalledWith({
      token_hash: 'local-only-test-token',
      type: 'recovery',
    });
  });
});

describe('Verify Email callback', () => {
  it('rejects recovery tokens on the email-verification route', async () => {
    const browser = mockBrowserHref(
      'https://example.test/verify#access_token=local-only-access-token&refresh_token=local-only-refresh-token&type=recovery',
    );

    try {
      let renderer!: ReactTestRenderer;
      await act(async () => {
        renderer = create(<VerifyEmail />);
        await Promise.resolve();
      });

      expect(visibleText(renderer)).toContain(t('verify.failed'));
      expect(visibleText(renderer)).toContain(t('info.link.expired'));
      expect(mockSetSession).not.toHaveBeenCalled();
    } finally {
      browser.restore();
    }
  });

  it('does not treat an ordinary session as proof of email verification', async () => {
    mockGetSession.mockResolvedValue({
      data: { session: { user: { id: 'existing-session-user' } } },
      error: null,
    });
    let renderer!: ReactTestRenderer;
    await act(async () => {
      renderer = create(<VerifyEmail />);
      await Promise.resolve();
    });

    expect(visibleText(renderer)).toContain(t('verify.failed'));
    expect(visibleText(renderer)).toContain(t('info.link.expired'));
    expect(mockGetSession).not.toHaveBeenCalled();
  });

  it.each(['signup', 'email'])(
    'accepts an implicit callback only when its type is %s',
    async (type) => {
      const browser = mockBrowserHref(
        `https://example.test/verify#access_token=local-only-access-token&refresh_token=local-only-refresh-token&type=${type}`,
      );
      let renderer: ReactTestRenderer | undefined;

      try {
        await act(async () => {
          renderer = create(<VerifyEmail />);
          await Promise.resolve();
        });

        if (!renderer) throw new Error('Verify Email route did not render');
        const rendered = renderer;
        expect(visibleText(rendered)).toContain(t('info.verified'));
        expect(mockSetSession).toHaveBeenCalledWith({
          access_token: 'local-only-access-token',
          refresh_token: 'local-only-refresh-token',
        });
        expect(browser.replaceState).toHaveBeenCalledWith(browser.historyState, '', '/verify');
      } finally {
        if (renderer) {
          const rendered = renderer;
          act(() => rendered.unmount());
        }
        browser.restore();
      }
    },
  );

  it('shows generic feedback when a valid-type callback cannot establish a session', async () => {
    mockSetSession.mockResolvedValue({ error: { message: 'Private verification detail' } });
    const browser = mockBrowserHref(
      'https://example.test/verify#access_token=local-only-access-token&refresh_token=local-only-refresh-token&type=signup',
    );
    let renderer: ReactTestRenderer | undefined;

    try {
      await act(async () => {
        renderer = create(<VerifyEmail />);
        await Promise.resolve();
      });

      if (!renderer) throw new Error('Verify Email route did not render');
      const rendered = renderer;
      expect(visibleText(rendered)).toContain(t('info.link.expired'));
      expect(visibleText(rendered)).not.toContain('Private verification detail');
      expect(mockSetSession).toHaveBeenCalledTimes(1);
    } finally {
      if (renderer) {
        const rendered = renderer;
        act(() => rendered.unmount());
      }
      browser.restore();
    }
  });

  it('verifies a signup callback and navigates to Login', async () => {
    mockSearchParams = {
      token_hash: 'local-only-test-token',
      type: 'signup',
    };
    jest.useFakeTimers();

    let renderer!: ReactTestRenderer;
    try {
      await act(async () => {
        renderer = create(<VerifyEmail />);
        await Promise.resolve();
      });

      expect(visibleText(renderer)).toContain(t('info.verified'));
      expect(mockVerifyOtp).toHaveBeenCalledWith({
        token_hash: 'local-only-test-token',
        type: 'signup',
      });

      act(() => {
        jest.advanceTimersByTime(1500);
      });
      expect(mockRouterReplace).toHaveBeenCalledWith('/(auth)/login');
    } finally {
      act(() => renderer.unmount());
      jest.clearAllTimers();
      jest.useRealTimers();
    }
  });

  it('clears callback credentials and shows a generic error for malformed descriptions', async () => {
    mockSearchParams = {
      error: 'access_denied',
      error_description: '%',
    };
    const browser = mockBrowserHref(
      'https://example.test/verify?error=access_denied&error_description=%25&keep=yes',
    );

    try {
      let renderer!: ReactTestRenderer;
      await act(async () => {
        renderer = create(<VerifyEmail />);
        await Promise.resolve();
      });

      expect(visibleText(renderer)).toContain(t('info.link.expired'));
      expect(visibleText(renderer)).not.toContain('%');
      expect(browser.replaceState).toHaveBeenCalledWith(
        browser.historyState,
        '',
        '/verify?keep=yes',
      );
      expect(mockVerifyOtp).not.toHaveBeenCalled();
    } finally {
      browser.restore();
    }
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
