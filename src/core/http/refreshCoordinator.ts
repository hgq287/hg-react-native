export type RefreshOutcome =
  | {status: 'refreshed'; accessToken: string}
  | {status: 'unauthorized'}
  | {status: 'transient_error'; error: unknown};

export interface RefreshCoordinator {
  refresh(): Promise<RefreshOutcome>;
}

/**
 * Ensures parallel 401 responses trigger only one token refresh request.
 * All callers share the same in-flight promise and receive the same result.
 */
export function createRefreshCoordinator(
  performRefresh: () => Promise<RefreshOutcome>,
): RefreshCoordinator {
  let inflight: Promise<RefreshOutcome> | null = null;

  return {
    refresh(): Promise<RefreshOutcome> {
      if (!inflight) {
        inflight = performRefresh().finally(() => {
          inflight = null;
        });
      }
      return inflight;
    },
  };
}
