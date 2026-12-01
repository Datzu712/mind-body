import { createFileRoute } from '@tanstack/react-router';

import { ClassesPage } from '@/features/reservations/pages/classes-page';

export const Route = createFileRoute('/dashboard/classes')({
    component: ClassesPage,
});
