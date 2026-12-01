import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { cancelMembership, createMembership, fetchMemberships } from '@/features/users/api/memberships';
import { membershipKeys } from '@/features/users/hooks/query-keys';
import type { CreateMembershipInput } from '@/features/users/types';

/** Membership history of a member, newest term first (index 0 is the current one). */
export function useMemberships(memberId: string | undefined) {
    return useQuery({
        queryKey: membershipKeys.byMember(memberId ?? ''),
        queryFn: async () => fetchMemberships(memberId ?? ''),
        enabled: !!memberId,
    });
}

/**
 * Create or renew: the API expires the member's previous ACTIVE term itself, so
 * there is nothing to send about it.
 */
export function useCreateMembership(memberId: string) {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (data: CreateMembershipInput) => createMembership(memberId, data),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: membershipKeys.byMember(memberId) });
        },
    });
}

/** Cancel a lapsed membership. The API rejects it with 409 while the term is still running. */
export function useCancelMembership(memberId: string) {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ membershipId, override }: { membershipId: string; override: boolean }) =>
            cancelMembership(membershipId, override),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: membershipKeys.byMember(memberId) });
        },
    });
}
