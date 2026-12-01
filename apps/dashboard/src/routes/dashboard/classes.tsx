import { createFileRoute } from '@tanstack/react-router';

import { requireManagement } from '@/features/auth/guards/require-management';
import { ClassesPage } from '@/features/reservations/pages/classes-page';

export const Route = createFileRoute('/dashboard/classes')({
    beforeLoad: ({ context }) => requireManagement(context.user),
    component: ClassesPage,
});
