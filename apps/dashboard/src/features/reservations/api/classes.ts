import { WEEK_DAYS } from '@/features/reservations/lib/schedule';
import type {
    ApiMutationImpact,
    ClassFormData,
    ClassStatus,
    GymClass,
    TrainerSummary,
    WeekDay,
} from '@/features/reservations/types';
import { apiFetch, ifMatch } from '@/shared/api/http-client';
import { toIsoDate } from '@/shared/lib/dates';

// ── Contrato wire y mapeo al dominio ────────────────────────────────────────

interface ApiClassSeries {
    id: string;
    name: string;
    description: string;
    trainerId: string;
    trainerName: string;
    weekdays: number[];
    localStartTime: string;
    durationMinutes: number;
    capacity: number;
    allowWaitlist: boolean;
    startsOn: string;
    status: 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';
    version: number;
}

/** ISO weekday (1=Lunes … 7=Domingo) ↔ nombre en español. */
const isoToWeekDay = (iso: number): WeekDay => WEEK_DAYS[iso - 1];
const weekDayToIso = (day: WeekDay): number => WEEK_DAYS.indexOf(day) + 1;

function toGymClass(api: ApiClassSeries): GymClass {
    return {
        id: api.id,
        name: api.name,
        description: api.description,
        trainerId: api.trainerId,
        trainerName: api.trainerName,
        days: api.weekdays.map(isoToWeekDay),
        time: api.localStartTime,
        durationMin: api.durationMinutes,
        capacity: api.capacity,
        allowWaitlist: api.allowWaitlist,
        status: api.status === 'INACTIVE' ? 'inactive' : 'active',
        version: api.version,
    };
}

function classWriteBody(dto: ClassFormData) {
    return {
        name: dto.name,
        description: dto.description,
        trainerId: dto.trainerId,
        weekdays: dto.days.map(weekDayToIso),
        localStartTime: dto.time,
        durationMinutes: dto.durationMin,
        capacity: dto.capacity,
        allowWaitlist: dto.allowWaitlist,
        // El form no expone fecha de inicio: la serie arranca hoy (local).
        startsOn: toIsoDate(new Date()),
    };
}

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
