import { createFileRoute } from '@tanstack/react-router';

import { RoutinesPage } from '@/features/routines/pages/routines-page';

export const Route = createFileRoute('/dashboard/routines/')({
    component: RoutinesPage,
});
