import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SessionProvider, useSession } from '../session';

const mockGetSession = jest.fn();
const mockOnAuthStateChange = jest.fn();
const mockUpdateUser = jest.fn();
const mockSignOut = jest.fn();
const mockUnsubscribe = jest.fn();
const mockRpc = jest.fn();
const mockFrom = jest.fn();

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(),
    setItem: jest.fn(),
    removeItem: jest.fn(),
  },
}));

jest.mock('../supabase', () => ({
  supabase: {
    auth: {
      getSession: (...args: unknown[]) => mockGetSession(...args),
      onAuthStateChange: (...args: unknown[]) => mockOnAuthStateChange(...args),
      updateUser: (...args: unknown[]) => mockUpdateUser(...args),
      signOut: (...args: unknown[]) => mockSignOut(...args),
    },
    rpc: (...args: unknown[]) => mockRpc(...args),
    from: (...args: unknown[]) => mockFrom(...args),
  },
}));

function SessionProbe({ capture }: { capture: (value: ReturnType<typeof useSession>) => void }) {
  capture(useSession());
  return null;
}

async function renderSession(
  capture: (value: ReturnType<typeof useSession>) => void,
): Promise<ReactTestRenderer> {
  let renderer!: ReactTestRenderer;
  await act(async () => {
    renderer = create(
      <SessionProvider>
        <SessionProbe capture={capture} />
      </SessionProvider>,
    );
    await Promise.resolve();
  });
  return renderer;
}

describe('SessionProvider password updates', () => {
  beforeEach(() => {
    jest.restoreAllMocks();
    (AsyncStorage.getItem as jest.Mock).mockReset().mockResolvedValue(null);
    (AsyncStorage.setItem as jest.Mock).mockReset().mockResolvedValue(null);
    (AsyncStorage.removeItem as jest.Mock).mockReset().mockResolvedValue(null);
    mockGetSession.mockReset().mockResolvedValue({ data: { session: null }, error: null });
    mockOnAuthStateChange.mockReset().mockReturnValue({
      data: { subscription: { unsubscribe: mockUnsubscribe } },
    });
    mockUpdateUser.mockReset().mockResolvedValue({ error: null });
    mockSignOut.mockReset().mockResolvedValue({ error: null });
    mockUnsubscribe.mockReset();
    mockRpc.mockReset().mockResolvedValue({ error: null });
    mockFrom.mockReset().mockReturnValue({
      select: () => ({
        eq: () => ({ maybeSingle: async () => ({ data: null, error: null }) }),
      }),
    });
  });

  it('logs a safe warning when other-session revocation returns an error', async () => {
    mockSignOut.mockResolvedValue({ error: { message: 'server detail' } });
    const warning = jest.spyOn(console, 'warn').mockImplementation(() => {});
    let session!: ReturnType<typeof useSession>;
    const renderer = await renderSession((value) => (session = value));

    let result: string | null = null;
    await act(async () => {
      result = await session.updatePassword('LocalOnlyPassword1');
    });

    expect(result).toBeNull();
    expect(mockUpdateUser).toHaveBeenCalledWith({ password: 'LocalOnlyPassword1' });
    expect(mockSignOut).toHaveBeenCalledWith({ scope: 'others' });
    expect(warning).toHaveBeenCalledWith(
      'Password updated, but other sessions could not be signed out.',
    );
    expect(warning.mock.calls.flat().join(' ')).not.toContain('LocalOnlyPassword1');
    expect(warning.mock.calls.flat().join(' ')).not.toContain('server detail');

    act(() => renderer.unmount());
  });

  it('logs a safe warning when other-session revocation throws after the password update', async () => {
    mockSignOut.mockRejectedValue(new Error('server detail'));
    const warning = jest.spyOn(console, 'warn').mockImplementation(() => {});
    let session!: ReturnType<typeof useSession>;
    const renderer = await renderSession((value) => (session = value));

    let result: string | null = null;
    await act(async () => {
      result = await session.updatePassword('LocalOnlyPassword1');
    });

    expect(result).toBeNull();
    expect(warning).toHaveBeenCalledWith(
      'Password updated, but other sessions could not be signed out.',
    );
    expect(warning.mock.calls.flat().join(' ')).not.toContain('LocalOnlyPassword1');

    act(() => renderer.unmount());
  });

  it.each(['light', 'dark', 'system'] as const)(
    'loads the authenticated user theme without writing it: %s',
    async (theme) => {
      const user = { id: 'user-a', user_metadata: {} };
      mockGetSession.mockResolvedValue({ data: { session: { user } }, error: null });
      mockFrom.mockReturnValue({
        select: jest.fn().mockImplementation((columns: string) => {
          expect(columns).toBe('name, currency_code, theme, onboarding_completed');
          return {
            eq: jest.fn().mockReturnValue({
              maybeSingle: jest.fn().mockResolvedValue({
                data: { name: null, currency_code: null, theme, onboarding_completed: false },
                error: null,
              }),
            }),
          };
        }),
      });

      let session!: ReturnType<typeof useSession>;
      const renderer = await renderSession((value) => (session = value));

      await act(async () => {
        await Promise.resolve();
      });

      expect(mockFrom).toHaveBeenCalledWith('user_settings');
      expect(session.themePreference).toBe(theme);
      expect(mockRpc).toHaveBeenCalledWith('ensure_user_setup');
      act(() => renderer.unmount());
    },
  );

  it('falls back without blocking when the settings query fails', async () => {
    mockGetSession.mockResolvedValue({
      data: { session: { user: { id: 'user-a', user_metadata: {} } } },
      error: null,
    });
    mockFrom.mockReturnValue({
      select: () => ({
        eq: () => ({
          maybeSingle: jest.fn().mockResolvedValue({ data: null, error: new Error('network') }),
        }),
      }),
    });

    let session!: ReturnType<typeof useSession>;
    const renderer = await renderSession((value) => (session = value));

    await act(async () => {
      await Promise.resolve();
    });

    expect(session.themePreference).toBeNull();
    expect(session.ready).toBe(true);
    act(() => renderer.unmount());
  });

  it('ignores a late settings response from the previous account', async () => {
    let resolveUserA!: (result: { data: unknown; error: null }) => void;
    let resolveUserB!: (result: { data: unknown; error: null }) => void;
    const userA = { id: 'user-a', user_metadata: {} };
    const userB = { id: 'user-b', user_metadata: {} };
    const settingsFor = (userId: string) =>
      new Promise<{ data: unknown; error: null }>((resolve) => {
        if (userId === userA.id) resolveUserA = resolve;
        else resolveUserB = resolve;
      });

    mockGetSession.mockResolvedValue({ data: { session: { user: userA } }, error: null });
    mockFrom.mockImplementation(() => ({
      select: () => ({
        eq: (_column: string, userId: string) => ({ maybeSingle: () => settingsFor(userId) }),
      }),
    }));

    let session!: ReturnType<typeof useSession>;
    let authCallback!: (_event: string, nextSession: unknown) => void;
    mockOnAuthStateChange.mockImplementation((callback: typeof authCallback) => {
      authCallback = callback;
      return { data: { subscription: { unsubscribe: mockUnsubscribe } } };
    });

    let renderer!: ReactTestRenderer;
    await act(async () => {
      renderer = create(
        <SessionProvider>
          <SessionProbe capture={(value) => (session = value)} />
        </SessionProvider>,
      );
      await Promise.resolve();
    });

    act(() => authCallback('SIGNED_IN', { user: userB }));
    await act(async () => {
      await Promise.resolve();
    });
    await act(async () => {
      resolveUserB({
        data: { name: null, currency_code: null, theme: 'dark', onboarding_completed: false },
        error: null,
      });
      await Promise.resolve();
    });
    await act(async () => {
      resolveUserA({
        data: { name: null, currency_code: null, theme: 'light', onboarding_completed: false },
        error: null,
      });
      await Promise.resolve();
    });

    expect(session.themePreference).toBe('dark');
    act(() => renderer.unmount());
  });
});
