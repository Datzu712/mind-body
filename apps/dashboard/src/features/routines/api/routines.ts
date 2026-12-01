import type {
    AddExerciseInput,
    AssignedMember,
    CreateRoutineInput,
    RoutineDetail,
    RoutineSummary,
    RoutinesFilters,
    UpdateExerciseItemInput,
    UpdateRoutineInput,
} from '@/features/routines/types';
import { apiFetch } from '@/shared/api/http-client';

export async function fetchRoutines(filters: RoutinesFilters): Promise<RoutineSummary[]> {
    const params = new URLSearchParams();
    if (filters.q) params.set('q', filters.q);
    if (filters.status) params.set('status', filters.status);
    const qs = params.toString();
    return apiFetch<RoutineSummary[]>(`/api/v1/routines${qs ? `?${qs}` : ''}`);
}

export async function fetchRoutine(id: string): Promise<RoutineDetail> {
    return apiFetch<RoutineDetail>(`/api/v1/routines/${id}`);
}

export async function createRoutine(data: CreateRoutineInput): Promise<RoutineDetail> {
    return apiFetch<RoutineDetail>('/api/v1/routines', { method: 'POST', body: JSON.stringify(data) });
}

export async function updateRoutine(routineId: string, data: UpdateRoutineInput): Promise<RoutineDetail> {
    return apiFetch<RoutineDetail>(`/api/v1/routines/${routineId}`, { method: 'PUT', body: JSON.stringify(data) });
}

export async function deleteRoutine(routineId: string): Promise<undefined> {
    return apiFetch<undefined>(`/api/v1/routines/${routineId}`, { method: 'DELETE' });
}

export async function addExercise(routineId: string, data: AddExerciseInput): Promise<RoutineDetail> {
    return apiFetch<RoutineDetail>(`/api/v1/routines/${routineId}/exercises`, {
        method: 'POST',
        body: JSON.stringify(data),
    });
}

export async function updateExerciseItem(
    routineId: string,
    { itemId, ...data }: UpdateExerciseItemInput,
): Promise<RoutineDetail> {
    return apiFetch<RoutineDetail>(`/api/v1/routines/${routineId}/exercises/${itemId}`, {
        method: 'PUT',
        body: JSON.stringify(data),
    });
}

export async function removeExerciseItem(routineId: string, itemId: string): Promise<RoutineDetail> {
    return apiFetch<RoutineDetail>(`/api/v1/routines/${routineId}/exercises/${itemId}`, { method: 'DELETE' });
}

export async function reorderExercises(routineId: string, itemIds: string[]): Promise<RoutineDetail> {
    return apiFetch<RoutineDetail>(`/api/v1/routines/${routineId}/exercises-order`, {
        method: 'PUT',
        body: JSON.stringify({ itemIds }),
    });
}

export async function fetchAssignedMembers(routineId: string): Promise<AssignedMember[]> {
    return apiFetch<AssignedMember[]>(`/api/v1/routines/${routineId}/members`);
}

export async function assignRoutine(routineId: string, memberId: string): Promise<undefined> {
    return apiFetch<undefined>(`/api/v1/routines/${routineId}/assign`, {
        method: 'POST',
        body: JSON.stringify({ memberId }),
    });
}
