import { createFileRoute } from '@tanstack/react-router';

import { HomePage } from '@/features/stats/pages/home-page';

export const Route = createFileRoute('/dashboard/')({
    component: HomePage,
});
