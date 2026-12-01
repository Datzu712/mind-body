import { useMutation, useQuery } from '@tanstack/react-query';
import { addDays, format } from 'date-fns';

import { fetchRescheduleOptions } from '@/features/reservations/api/reservations';
import { cancelSession, fetchSession, fetchSessions, moveSession } from '@/features/reservations/api/sessions';
import { reservationKeys } from '@/features/reservations/hooks/query-keys';
import { useInvalidateReservations } from '@/features/reservations/hooks/use-invalidate-reservations';
import { weekStartForOffset } from '@/features/reservations/lib/schedule';

// `mine`: agenda propia del entrenador. Es un filtro del servidor, no un permiso —
// el catálogo completo lo puede leer cualquier rol autenticado.
export function useWeekSessions(weekOffset: number, mine = false) {
    const start = weekStartForOffset(weekOffset);
    const from = format(start, 'yyyy-MM-dd');
    const to = format(addDays(start, 6), 'yyyy-MM-dd');
    return useQuery({
        queryKey: reservationKeys.sessions(from, to, mine),
        queryFn: async () => fetchSessions(from, to, mine),
    });
}

export function useSession(id: string | null) {
    return useQuery({
        queryKey: reservationKeys.session(id ?? 'none'),
        queryFn: async () => fetchSession(id ?? ''),
        enabled: !!id,
    });
}

export function useMoveSession() {
    const invalidate = useInvalidateReservations();
    return useMutation({
        mutationFn: async ({
            id,
            date,
            startTime,
            version,
        }: {
            id: string;
            date: string;
            startTime: string;
            version: number;
        }) => moveSession(id, { date, startTime }, version),
        onSuccess: invalidate,
    });
}

export function useCancelSession() {
    const invalidate = useInvalidateReservations();
    return useMutation({
        mutationFn: async ({ id, version }: { id: string; version: number }) => cancelSession(id, version),
        onSuccess: invalidate,
    });
}

export function useRescheduleOptions(reservationId: string, enabled: boolean) {
    return useQuery({
        queryKey: reservationKeys.rescheduleOptions(reservationId),
        queryFn: async () => fetchRescheduleOptions(reservationId),
        enabled,
    });
}
