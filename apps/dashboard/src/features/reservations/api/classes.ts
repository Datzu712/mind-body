import {
    ApiClassSeries,
    ApiMutationImpact,
    toGymClass,
    classWriteBody,
    ifMatch,
} from '@/features/reservations/api/wire';
import type { ClassFormData, ClassStatus, GymClass, TrainerSummary } from '@/features/reservations/types';
import { apiFetch } from '@/shared/api/http-client';

// ── Clases (series) ─────────────────────────────────────────────────────────

export async function fetchClasses(): Promise<GymClass[]> {
    const rows = await apiFetch<ApiClassSeries[]>('/api/v1/classes');
    return rows.map(toGymClass);
}

export async function fetchTrainers(): Promise<TrainerSummary[]> {
    return await apiFetch<TrainerSummary[]>('/api/v1/classes/trainer-options');
}

export async function createClass(dto: ClassFormData): Promise<GymClass> {
    const result = await apiFetch<{ classSeries: ApiClassSeries }>('/api/v1/classes', {
        method: 'POST',
        body: JSON.stringify({ ...classWriteBody(dto), status: dto.status === 'inactive' ? 'INACTIVE' : 'ACTIVE' }),
    });
    return toGymClass(result.classSeries);
}

export async function updateClass(
    id: string,
    dto: ClassFormData,
    version: number,
): Promise<{ classSeries: GymClass; affectedReservations: number }> {
    const result = await apiFetch<{ classSeries: ApiClassSeries; impact: ApiMutationImpact }>(`/api/v1/classes/${id}`, {
        method: 'PUT',
        headers: ifMatch(version),
        body: JSON.stringify(classWriteBody(dto)),
    });
    return { classSeries: toGymClass(result.classSeries), affectedReservations: result.impact.cancelledReservations };
}

export async function setClassStatus(
    id: string,
    status: ClassStatus,
    version: number,
): Promise<{ classSeries: GymClass; affectedReservations: number }> {
    const result = await apiFetch<{ classSeries: ApiClassSeries; impact: ApiMutationImpact }>(
        `/api/v1/classes/${id}/status`,
        {
            method: 'PUT',
            headers: ifMatch(version),
            body: JSON.stringify({ status: status === 'inactive' ? 'INACTIVE' : 'ACTIVE' }),
        },
    );
    return { classSeries: toGymClass(result.classSeries), affectedReservations: result.impact.cancelledReservations };
}

/** El backend archiva (borrado lógico): la serie desaparece del listado. */
export async function deleteClass(id: string, version: number): Promise<{ affectedReservations: number }> {
    const result = await apiFetch<{ impact: ApiMutationImpact }>(`/api/v1/classes/${id}`, {
        method: 'DELETE',
        headers: ifMatch(version),
    });
    return { affectedReservations: result.impact.cancelledReservations };
}
