import { useMutation, useQuery } from '@tanstack/react-query';

import { cancelReservation, markAttendance, rescheduleReservation } from '@/features/reservations/api/reservations';
import { fetchSessionReservations } from '@/features/reservations/api/sessions';
import { reservationKeys } from '@/features/reservations/hooks/query-keys';
import { useInvalidateReservations } from '@/features/reservations/hooks/use-invalidate-reservations';

export function useSessionReservations(id: string | null) {
    return useQuery({
        queryKey: reservationKeys.sessionReservations(id ?? 'none'),
        queryFn: async () => fetchSessionReservations(id ?? ''),
        enabled: !!id,
    });
}

export function useCancelReservation() {
    const invalidate = useInvalidateReservations();
    return useMutation({ mutationFn: async (id: string) => cancelReservation(id), onSuccess: invalidate });
}

export function useRescheduleReservation() {
    const invalidate = useInvalidateReservations();
    return useMutation({
        mutationFn: async ({ id, newSessionId }: { id: string; newSessionId: string }) =>
            rescheduleReservation(id, newSessionId),
        onSuccess: invalidate,
    });
}

export function useMarkAttendance() {
    const invalidate = useInvalidateReservations();
    return useMutation({
        mutationFn: async ({ id, attended }: { id: string; attended: boolean }) => markAttendance(id, attended),
        onSuccess: invalidate,
    });
}
