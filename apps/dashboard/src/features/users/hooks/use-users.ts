import { useQuery } from '@tanstack/react-query';

import { fetchUser, fetchUsers } from '@/features/users/api/users';
import { userKeys } from '@/features/users/hooks/query-keys';
import type { UsersFilters } from '@/features/users/types';

export function useUsers(filters: UsersFilters = {}) {
    return useQuery({
        queryKey: userKeys.list(filters as Record<string, unknown>),
        queryFn: async () => fetchUsers(filters),
    });
}

export function useUser(id: string) {
    return useQuery({
        queryKey: userKeys.detail(id),
        queryFn: async () => fetchUser(id),
        enabled: !!id,
    });
}
