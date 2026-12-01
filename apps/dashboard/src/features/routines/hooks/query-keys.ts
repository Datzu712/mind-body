import type { RoutinesFilters } from '@/features/routines/types';

export const routineKeys = {
    all: ['routines'] as const,
    list: (filters: RoutinesFilters) => ['routines', 'list', filters] as const,
    detail: (id: string) => ['routines', 'detail', id] as const,
    members: (routineId: string) => ['routines', routineId, 'members'] as const,
    forgeHistory: (routineId: string) => ['routines', 'forge-history', routineId] as const,
};
