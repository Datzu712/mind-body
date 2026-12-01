import type { ExerciseDetail, ExerciseFacets, ExercisesFilters, PaginatedExercises } from '@/features/exercises/types';
import { apiFetch } from '@/shared/api/http-client';
import { toQueryString } from '@/shared/api/query-string';

export async function fetchExercises(filters: ExercisesFilters): Promise<PaginatedExercises> {
    const { limit, offset, q, bodyPart, equipment } = filters;
    return apiFetch<PaginatedExercises>(`/api/v1/exercises${toQueryString({ limit, offset, q, bodyPart, equipment })}`);
}

export async function fetchExercise(id: string): Promise<ExerciseDetail> {
    return apiFetch<ExerciseDetail>(`/api/v1/exercises/${id}`);
}

export async function fetchExerciseFacets(): Promise<ExerciseFacets> {
    return apiFetch<ExerciseFacets>('/api/v1/exercises/facets');
}
