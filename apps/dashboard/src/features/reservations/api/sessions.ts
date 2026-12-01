import {
    ApiSession,
    ApiRosterEntry,
    ApiMutationImpact,
    toSession,
    toReservation,
    ifMatch,
} from '@/features/reservations/api/wire';
import type { Reservation, SessionOccupancy } from '@/features/reservations/types';
import { apiFetch } from '@/shared/api/http-client';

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
