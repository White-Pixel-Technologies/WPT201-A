import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SessionProvider, useSession } from '../session';

const mockGetSession = jest.fn();
const mockOnAuthStateChange = jest.fn();
const mockUpdateUser = jest.fn();
const mockSignOut = jest.fn();
const mockUnsubscribe = jest.fn();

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
});
