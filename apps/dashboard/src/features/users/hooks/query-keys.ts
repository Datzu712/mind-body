export const userKeys = {
    all: ['users'] as const,
    list: (filters: Record<string, unknown>) => ['users', 'list', filters] as const,
    detail: (id: string) => ['users', 'detail', id] as const,
};

export const tseKeys = {
    lookup: (cedula: string) => ['tse', cedula] as const,
};

export const memberProgressKeys = {
    measurements: (id: string, from?: string, to?: string) =>
        ['members', id, 'measurements', { from: from ?? null, to: to ?? null }] as const,
    summary: (id: string) => ['members', id, 'measurements', 'summary'] as const,
    activity: (id: string, from: string, to: string) => ['members', id, 'activity', { from, to }] as const,
};

// Every id here is `members.id` (the member PROFILE id), never `users.id`.
export const membershipKeys = {
    byMember: (memberId: string) => ['memberships', memberId] as const,
};
