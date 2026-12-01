import { useQuery, useQueryClient } from '@tanstack/react-query';

import { getMe, logout as logoutRequest } from '@/features/auth/api/auth';
import { AUTH_QUERY_KEY } from '@/features/auth/hooks/query-keys';
import type { AuthUser } from '@/features/auth/types';
import { ApiError } from '@/shared/api/http-client';

export function useAuth() {
    const queryClient = useQueryClient();

    const query = useQuery<AuthUser>({
        queryKey: AUTH_QUERY_KEY,
        queryFn: getMe,
        retry: false,
        staleTime: 1000 * 60 * 5,
        refetchOnWindowFocus: true,
    });

    const logout = async () => {
        try {
            const data = await logoutRequest();
            queryClient.removeQueries({ queryKey: AUTH_QUERY_KEY });
            window.location.href = data.logoutUrl;
        } catch {
            // Even if logout API fails, redirect to login
            window.location.href = '/';
        }
    };

    return {
        user: query.data,
        isLoading: query.isLoading,
        isAuthenticated: query.isSuccess,
        isError: query.isError,
        error: query.error,
        is401: query.error instanceof ApiError && query.error.status === 401,
        logout,
    };
}
