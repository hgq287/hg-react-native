export type NetworkListener = (isOnline: boolean) => void;

export interface NetworkMonitor {
  isOnline(): boolean;
  subscribe(listener: NetworkListener): () => void;
  setOnline(online: boolean): void;
}

export function createDefaultNetworkMonitor(
  initialOnline = true,
): NetworkMonitor {
  let online = initialOnline;
  const listeners = new Set<NetworkListener>();

  return {
    isOnline() {
      return online;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    setOnline(next) {
      if (next === online) {
        return;
      }
      online = next;
      for (const listener of Array.from(listeners)) {
        listener(online);
      }
    },
  };
}
