import type { ExercisesFilters } from '@/features/exercises/types';

export const exerciseKeys = {
    all: ['exercises'] as const,
    list: (filters: ExercisesFilters) => ['exercises', 'list', filters] as const,
    detail: (id: string) => ['exercises', 'detail', id] as const,
    facets: ['exercises', 'facets'] as const,
};
