import { createFileRoute } from '@tanstack/react-router';

import { ReservationsPage } from '@/features/reservations/pages/reservations-page';

export const Route = createFileRoute('/dashboard/reservations')({
    component: ReservationsPage,
});
