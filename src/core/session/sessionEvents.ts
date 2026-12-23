export type UnauthorizedListener = () => void;

export interface SessionEvents {
  subscribe(listener: UnauthorizedListener): () => void;
  notifyUnauthorized(): void;
  clear(): void;
}

export function createSessionEvents(): SessionEvents {
  const listeners = new Set<UnauthorizedListener>();

  return {
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },

    notifyUnauthorized() {
      for (const listener of Array.from(listeners)) {
        listener();
      }
    },

    clear() {
      listeners.clear();
    },
  };
}

export const sessionEvents = createSessionEvents();
