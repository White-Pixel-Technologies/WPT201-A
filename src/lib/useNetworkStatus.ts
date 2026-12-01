import { useEffect, useState } from 'react';
import * as Network from 'expo-network';

export type NetworkStatus = 'checking' | 'online' | 'offline' | 'unknown';

export function getNetworkStatus(state: Network.NetworkState): Exclude<NetworkStatus, 'checking'> {
  if (state.isConnected === false || state.isInternetReachable === false) {
    return 'offline';
  }

  if (state.isConnected === true && state.isInternetReachable === true) {
    return 'online';
  }

  return 'unknown';
}

export function useNetworkStatus() {
  const [status, setStatus] = useState<NetworkStatus>('checking');

  useEffect(() => {
    let mounted = true;
    let receivedNetworkEvent = false;

    Network.getNetworkStateAsync()
      .then((state) => {
        if (mounted && !receivedNetworkEvent) {
          setStatus(getNetworkStatus(state));
        }
      })
      .catch(() => {
        if (mounted && !receivedNetworkEvent) {
          setStatus('unknown');
        }
      });

    const subscription = Network.addNetworkStateListener((state) => {
      if (mounted) {
        receivedNetworkEvent = true;
        setStatus(getNetworkStatus(state));
      }
    });

    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);

  return { isOnline: status === 'online', status };
}
