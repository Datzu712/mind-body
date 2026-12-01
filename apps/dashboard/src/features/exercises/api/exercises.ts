import type { ExerciseDetail, ExerciseFacets, ExercisesFilters, PaginatedExercises } from '@/features/exercises/types';
import { apiFetch } from '@/shared/api/http-client';

export async function fetchExercises(filters: ExercisesFilters): Promise<PaginatedExercises> {
    const params = new URLSearchParams({ limit: String(filters.limit), offset: String(filters.offset) });
    if (filters.q) params.set('q', filters.q);
    if (filters.bodyPart) params.set('bodyPart', filters.bodyPart);
    if (filters.equipment) params.set('equipment', filters.equipment);
    return apiFetch<PaginatedExercises>(`/api/v1/exercises?${params.toString()}`);
}

export async function fetchExercise(id: string): Promise<ExerciseDetail> {
    return apiFetch<ExerciseDetail>(`/api/v1/exercises/${id}`);
}

export async function fetchExerciseFacets(): Promise<ExerciseFacets> {
    return apiFetch<ExerciseFacets>('/api/v1/exercises/facets');
}
