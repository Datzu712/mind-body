import { useQuery } from '@tanstack/react-query';

import { fetchRoutine, fetchRoutines } from '@/features/routines/api/routines';
import { routineKeys } from '@/features/routines/hooks/query-keys';
import type { RoutinesFilters } from '@/features/routines/types';

export function useRoutines(filters: RoutinesFilters) {
    return useQuery({
        queryKey: routineKeys.list(filters),
        queryFn: async () => fetchRoutines(filters),
    });
}

export function useRoutine(id: string) {
    return useQuery({
        queryKey: routineKeys.detail(id),
        queryFn: async () => fetchRoutine(id),
        enabled: !!id,
    });
}
