// Every id here is `members.id` (the member PROFILE id, `user.memberProfile.id`),
// never `users.id` — that is what the API keys memberships by.

import type { CreateMembershipInput, Membership } from '@/features/users/types';
import { apiFetch } from '@/shared/api/http-client';

export async function fetchMemberships(memberId: string): Promise<Membership[]> {
    return apiFetch<Membership[]>(`/api/v1/memberships?memberId=${memberId}`);
}

export async function createMembership(memberId: string, data: CreateMembershipInput): Promise<Membership> {
    return apiFetch<Membership>('/api/v1/memberships', {
        method: 'POST',
        body: JSON.stringify({ memberId, ...data }),
    });
}

/**
 * `override` is what lets management cancel a term that is still running;
 * the API refuses without it, so the intent travels explicitly.
 */
export async function cancelMembership(membershipId: string, override: boolean): Promise<Membership> {
    return apiFetch<Membership>(`/api/v1/memberships/${membershipId}/cancel`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: override ? 'ADMIN_OVERRIDE' : 'TERM_LAPSED' }),
    });
}
