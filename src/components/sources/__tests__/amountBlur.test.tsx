import React from 'react';
import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';
import { StyleSheet, TextInput, View } from 'react-native';
import OnboardingSourceScreen from '../../../app/onboarding/source';
import { t } from '../../../i18n';
import { darkColors, lightColors } from '../../../theme/colors';
import SourceForm from '../SourceForm';

const mockRouter = {
  back: jest.fn(),
  push: jest.fn(),
  replace: jest.fn(),
};
let mockColors = lightColors;

jest.mock('expo-router', () => ({
  useRouter: () => mockRouter,
}));

jest.mock('../../../lib/session', () => ({
  useSession: () => ({
    currencyCode: 'INR',
    setOnboardingStep: jest.fn(),
    markOnboardingComplete: jest.fn(),
  }),
}));

jest.mock('../../../lib/useSafeSave', () => ({
  useSafeSave: () => ({
    save: jest.fn(),
    isSaving: false,
    isOnline: true,
    errorMessage: '',
    clearError: jest.fn(),
  }),
}));

jest.mock('../../../lib/useNetworkStatus', () => ({
  useNetworkStatus: () => ({ isOnline: true }),
}));

jest.mock('../../../lib/supabase', () => ({
  supabase: {
    from: jest.fn(),
    rpc: jest.fn(),
  },
}));

jest.mock('../../../theme/theme-context', () => ({
  useTheme: () => ({ colors: mockColors, resolvedMode: 'light' }),
}));

jest.mock('../../../components/ui/ConfirmSheet', () => ({
  __esModule: true,
  default: () => null,
}));

jest.mock('../../../components/ui/InlineError', () => ({
  __esModule: true,
  default: () => null,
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

function findInput(renderer: ReactTestRenderer, label: string): ReactTestInstance {
  const input = renderer.root
    .findAllByType(TextInput)
    .find((instance) => instance.props.accessibilityLabel === label);

  if (!input) throw new Error(`Could not find TextInput with label "${label}"`);
  return input;
}

function selectCard(renderer: ReactTestRenderer, label: string) {
  const cardOption = renderer.root
    .findAllByProps({ accessibilityLabel: label })
    .find((instance) => instance.props.accessibilityLabel === label);

  if (!cardOption) throw new Error(`Could not find card option "${label}"`);
  act(() => {
    cardOption.props.onPress();
  });
}

beforeEach(() => {
  mockColors = lightColors;
});

describe('SourceForm amount finishing', () => {
  it.each([
    ['Light', lightColors],
    ['Dark', darkColors],
  ] as const)('uses semantic card and input colors in %s mode', (_mode, colors) => {
    mockColors = colors;
    const renderer = render(
      <SourceForm existingSources={[]} onSuccess={jest.fn()} onCancel={jest.fn()} />,
    );
    const nameInput = findInput(renderer, t('source.form.name.label'));

    expect(StyleSheet.flatten(nameInput.props.style)).toMatchObject({
      color: colors.text,
      backgroundColor: colors.inputBackground,
      borderColor: colors.border,
    });
    expect(
      renderer.root
        .findAllByType(View)
        .some((node) => StyleSheet.flatten(node.props.style)?.backgroundColor === colors.surface),
    ).toBe(true);

    act(() => renderer.unmount());
  });

  it('finishes opening amount on blur and validates the updated value', async () => {
    const renderer = render(
      <SourceForm existingSources={[]} onSuccess={jest.fn()} onCancel={jest.fn()} />,
    );
    const label = t('source.form.opening_balance');

    act(() => {
      findInput(renderer, label).props.onChangeText('50.');
    });
    await act(async () => {
      findInput(renderer, label).props.onBlur();
    });

    expect(findInput(renderer, label).props.value).toBe('50.00');

    act(() => {
      findInput(renderer, label).props.onChangeText('');
    });
    await act(async () => {
      findInput(renderer, label).props.onBlur();
    });

    expect(findInput(renderer, label).props.value).toBe('');
    expect(
      renderer.root.findAllByProps({ children: t('err.amount.invalid') }).length,
    ).toBeGreaterThan(0);
  });

  it('finishes credit limit on blur without changing its validation rules', async () => {
    const renderer = render(
      <SourceForm existingSources={[]} onSuccess={jest.fn()} onCancel={jest.fn()} />,
    );
    selectCard(renderer, t('source.form.type.card'));
    const creditLimitLabel = t('source.form.credit_limit');

    act(() => {
      findInput(renderer, creditLimitLabel).props.onChangeText('7.5');
    });
    await act(async () => {
      findInput(renderer, creditLimitLabel).props.onBlur();
    });

    expect(findInput(renderer, creditLimitLabel).props.value).toBe('7.50');
  });
});

describe('Onboarding source amount finishing', () => {
  it('finishes opening balance, credit limit, and outstanding on blur', () => {
    const renderer = render(<OnboardingSourceScreen />);
    const openingBalanceLabel = t('onboarding.source.opening_balance');

    act(() => {
      findInput(renderer, openingBalanceLabel).props.onChangeText('50.');
    });
    act(() => {
      findInput(renderer, openingBalanceLabel).props.onBlur();
    });
    expect(findInput(renderer, openingBalanceLabel).props.value).toBe('50.00');

    selectCard(renderer, t('onboarding.source.type.card'));
    const creditLimitLabel = t('onboarding.source.credit_limit');
    const outstandingLabel = t('onboarding.source.current_outstanding');

    act(() => {
      findInput(renderer, creditLimitLabel).props.onChangeText('7.5');
    });
    act(() => {
      findInput(renderer, creditLimitLabel).props.onBlur();
      findInput(renderer, outstandingLabel).props.onChangeText('0.');
    });
    act(() => {
      findInput(renderer, outstandingLabel).props.onBlur();
    });

    expect(findInput(renderer, creditLimitLabel).props.value).toBe('7.50');
    expect(findInput(renderer, outstandingLabel).props.value).toBe('0.00');
  });
});
