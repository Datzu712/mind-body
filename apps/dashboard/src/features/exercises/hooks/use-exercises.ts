import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { fetchExercise, fetchExerciseFacets, fetchExercises } from '@/features/exercises/api/exercises';
import { exerciseKeys } from '@/features/exercises/hooks/query-keys';
import type { ExercisesFilters } from '@/features/exercises/types';

export function useExercises(filters: ExercisesFilters) {
    return useQuery({
        queryKey: exerciseKeys.list(filters),
        queryFn: async () => fetchExercises(filters),
        // Mantiene la página anterior visible mientras llega la nueva (sin flash).
        placeholderData: keepPreviousData,
    });
}

export function useExercise(id: string | null) {
    return useQuery({
        queryKey: exerciseKeys.detail(id ?? ''),
        queryFn: async () => fetchExercise(id ?? ''),
        enabled: !!id,
    });
}

export function useExerciseFacets() {
    return useQuery({
        queryKey: exerciseKeys.facets,
        queryFn: fetchExerciseFacets,
        staleTime: Infinity, // el catálogo es fijo: no revalidar en cada mount
    });
}
