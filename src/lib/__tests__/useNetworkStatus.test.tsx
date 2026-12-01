import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import * as Network from 'expo-network';
import { getNetworkStatus, useNetworkStatus } from '../useNetworkStatus';

jest.mock('expo-network', () => ({
  getNetworkStateAsync: jest.fn(),
  addNetworkStateListener: jest.fn(),
}));

const mockGetNetworkStateAsync = Network.getNetworkStateAsync as jest.MockedFunction<
  typeof Network.getNetworkStateAsync
>;
const mockAddNetworkStateListener = Network.addNetworkStateListener as jest.MockedFunction<
  typeof Network.addNetworkStateListener
>;
const mockRemove = jest.fn();
let mockNetworkListener: ((state: Network.NetworkState) => void) | undefined;

function NetworkStatusProbe({
  capture,
}: {
  capture: (value: ReturnType<typeof useNetworkStatus>) => void;
}) {
  capture(useNetworkStatus());
  return null;
}

describe('useNetworkStatus', () => {
  let renderer: ReactTestRenderer | undefined;

  beforeEach(() => {
    mockGetNetworkStateAsync.mockReset().mockReturnValue(new Promise(() => {}));
    mockAddNetworkStateListener.mockReset().mockImplementation((listener) => {
      mockNetworkListener = listener;
      return { remove: mockRemove };
    });
    mockRemove.mockReset();
    mockNetworkListener = undefined;
  });

  afterEach(() => {
    if (renderer) {
      act(() => renderer?.unmount());
      renderer = undefined;
    }
  });

  it('starts in a fail-closed checking state', () => {
    let latest!: ReturnType<typeof useNetworkStatus>;

    act(() => {
      renderer = create(<NetworkStatusProbe capture={(value) => (latest = value)} />);
    });

    expect(latest).toEqual({ isOnline: false, status: 'checking' });
  });

  it('reports an unavailable state if the initial connectivity request rejects', async () => {
    mockGetNetworkStateAsync.mockRejectedValueOnce(new Error('local network lookup failed'));
    let latest!: ReturnType<typeof useNetworkStatus>;

    await act(async () => {
      renderer = create(<NetworkStatusProbe capture={(value) => (latest = value)} />);
      await Promise.resolve();
    });

    expect(latest).toEqual({ isOnline: false, status: 'unknown' });
  });

  it('classifies listener values conservatively and applies later connectivity changes', () => {
    let latest!: ReturnType<typeof useNetworkStatus>;

    act(() => {
      renderer = create(<NetworkStatusProbe capture={(value) => (latest = value)} />);
    });

    act(() => mockNetworkListener?.({ isConnected: true, isInternetReachable: true }));
    expect(latest).toEqual({ isOnline: true, status: 'online' });

    act(() => mockNetworkListener?.({ isConnected: true, isInternetReachable: false }));
    expect(latest).toEqual({ isOnline: false, status: 'offline' });

    act(() => mockNetworkListener?.({ isConnected: true }));
    expect(latest).toEqual({ isOnline: false, status: 'unknown' });
    expect(getNetworkStatus({ isConnected: false, isInternetReachable: true })).toBe('offline');
  });

  it('does not let a stale initial query overwrite a newer listener event', async () => {
    let resolveInitialState!: (state: Network.NetworkState) => void;
    mockGetNetworkStateAsync.mockReturnValue(
      new Promise((resolve) => {
        resolveInitialState = resolve;
      }),
    );
    let latest!: ReturnType<typeof useNetworkStatus>;

    act(() => {
      renderer = create(<NetworkStatusProbe capture={(value) => (latest = value)} />);
    });
    act(() => mockNetworkListener?.({ isConnected: true, isInternetReachable: true }));
    await act(async () => {
      resolveInitialState({ isConnected: false, isInternetReachable: false });
      await Promise.resolve();
    });

    expect(latest).toEqual({ isOnline: true, status: 'online' });
  });
});
