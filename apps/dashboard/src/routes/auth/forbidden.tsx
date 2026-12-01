import { createFileRoute } from '@tanstack/react-router';

import { ForbiddenPage } from '@/features/auth/pages/forbidden-page';

export const Route = createFileRoute('/auth/forbidden')({
    component: ForbiddenPage,
});
