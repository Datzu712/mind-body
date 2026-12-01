import type {
    ApiMutationImpact,
    Reservation,
    ReservationStatus,
    SessionOccupancy,
} from '@/features/reservations/types';
import { apiFetch, ifMatch } from '@/shared/api/http-client';

// ── Contrato wire y mapeo al dominio ────────────────────────────────────────

export interface ApiSession {
    id: string;
    classId: string;
    className: string;
    trainerId: string;
    trainerName: string;
    localDate: string;
    startTime: string;
    endTime: string;
    capacity: number;
    booked: number;
    availableSpots: number;
    status: 'SCHEDULED' | 'CANCELLED';
    version: number;
}

type ApiReservationStatus = 'CONFIRMED' | 'ATTENDED' | 'NO_SHOW' | 'CANCELLED';

interface ApiReservation {
    id: string;
    status: ApiReservationStatus;
    session: { id: string };
    createdAt: string;
}

interface ApiRosterEntry {
    reservation: ApiReservation;
    member: { id: string; name: string };
}

const RESERVATION_STATUS: Record<ApiReservationStatus, ReservationStatus> = {
    CONFIRMED: 'confirmada',
    ATTENDED: 'asistio',
    NO_SHOW: 'falto',
    CANCELLED: 'cancelada',
};

export function toSession(api: ApiSession): SessionOccupancy {
    return {
        id: api.id,
        classId: api.classId,
        className: api.className,
        trainerId: api.trainerId,
        trainerName: api.trainerName,
        date: api.localDate,
        startTime: api.startTime,
        endTime: api.endTime,
        capacity: api.capacity,
        status: api.status === 'CANCELLED' ? 'cancelada' : 'programada',
        version: api.version,
        booked: api.booked,
        availableSpots: api.availableSpots,
    };
}

function toReservation(entry: ApiRosterEntry): Reservation {
    return {
        id: entry.reservation.id,
        sessionId: entry.reservation.session.id,
        memberId: entry.member.id,
        memberName: entry.member.name,
        status: RESERVATION_STATUS[entry.reservation.status],
        createdAt: entry.reservation.createdAt,
    };
}

// ── Sesiones ────────────────────────────────────────────────────────────────

export async function fetchSessions(from: string, to: string, mine = false): Promise<SessionOccupancy[]> {
    const rows = await apiFetch<ApiSession[]>(
        `/api/v1/class-sessions?from=${from}&to=${to}&includeCancelled=true${mine ? '&mine=true' : ''}`,
    );
    return rows.map(toSession);
}

export async function fetchSession(id: string): Promise<SessionOccupancy> {
    return toSession(await apiFetch<ApiSession>(`/api/v1/class-sessions/${id}`));
}

export async function moveSession(
    id: string,
    dto: { date: string; startTime: string },
    version: number,
): Promise<void> {
    await apiFetch(`/api/v1/class-sessions/${id}/schedule`, {
        method: 'PUT',
        headers: ifMatch(version),
        body: JSON.stringify(dto),
    });
}

export async function cancelSession(id: string, version: number): Promise<{ affectedReservations: number }> {
    const result = await apiFetch<{ impact: ApiMutationImpact }>(`/api/v1/class-sessions/${id}/cancel`, {
        method: 'POST',
        headers: ifMatch(version),
    });
    return { affectedReservations: result.impact.cancelledReservations };
}

export async function fetchSessionReservations(sessionId: string): Promise<Reservation[]> {
    const rows = await apiFetch<ApiRosterEntry[]>(`/api/v1/class-sessions/${sessionId}/reservations`);
    return rows.map(toReservation);
}
