import { useQueryClient } from '@tanstack/react-query';

import { reservationKeys } from '@/features/reservations/hooks/query-keys';

// Invalidan las raíces afectadas; el server recalcula ocupación e impactos.
export function useInvalidateReservations() {
    const queryClient = useQueryClient();
    return () => {
        void queryClient.invalidateQueries({ queryKey: reservationKeys.classes });
        void queryClient.invalidateQueries({ queryKey: ['sessions'] });
        void queryClient.invalidateQueries({ queryKey: ['reservations'] });
    };
}
