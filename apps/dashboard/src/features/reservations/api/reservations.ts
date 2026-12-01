import { type ApiSession, toSession } from '@/features/reservations/api/sessions';
import type { SessionOccupancy } from '@/features/reservations/types';
import { apiFetch } from '@/shared/api/http-client';

// ── Reservas ────────────────────────────────────────────────────────────────

/**
 * Cancelación administrativa con reglas del miembro (MEMBER_REQUEST): dentro
 * de la ventana de 12 h el backend la registra como falto (no-show).
 */
export async function cancelReservation(id: string): Promise<{ registeredAsNoShow: boolean }> {
    const result = await apiFetch<{ registeredAsNoShow: boolean }>(`/api/v1/reservations/${id}/cancel`, {
        method: 'POST',
        body: JSON.stringify({ reason: 'MEMBER_REQUEST' }),
    });
    return { registeredAsNoShow: result.registeredAsNoShow };
}

export async function rescheduleReservation(id: string, newSessionId: string): Promise<void> {
    await apiFetch(`/api/v1/reservations/${id}/reschedule`, {
        method: 'POST',
        body: JSON.stringify({ targetSessionId: newSessionId }),
    });
}

export async function markAttendance(id: string, attended: boolean): Promise<void> {
    await apiFetch(`/api/v1/reservations/${id}/attendance`, {
        method: 'PUT',
        body: JSON.stringify({ attended }),
    });
}

export async function fetchRescheduleOptions(reservationId: string): Promise<SessionOccupancy[]> {
    const rows = await apiFetch<ApiSession[]>(`/api/v1/reservations/${reservationId}/reschedule-options`);
    return rows.map(toSession);
}
