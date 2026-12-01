import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';

import { ApiError } from '@/shared/api/http-client';

// Signal for 401 detection — set by the providers, fired by the QueryClient error handlers.
let onSessionExpired: (() => void) | null = null;

/** Registers what to do when any query or mutation fails with a 401. Pass null to unregister. */
export function setSessionExpiredHandler(handler: (() => void) | null): void {
    onSessionExpired = handler;
}

function handle401(error: unknown) {
    if (error instanceof ApiError && error.status === 401) {
        onSessionExpired?.();
    }
}

export const queryClient = new QueryClient({
    queryCache: new QueryCache({ onError: handle401 }),
    mutationCache: new MutationCache({ onError: handle401 }),
    defaultOptions: {
        queries: {
            staleTime: 1000 * 60 * 5,
            refetchOnWindowFocus: false,
        },
    },
});
