import { createFileRoute } from '@tanstack/react-router';

import { DashboardLayout } from '@/app/layouts/dashboard/dashboard-layout';
import { requireSession } from '@/features/auth/guards/require-session';

export const Route = createFileRoute('/dashboard')({
    beforeLoad: async ({ context, location }) => requireSession(context.queryClient, location.pathname),
    component: DashboardLayout,
});
