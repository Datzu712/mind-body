import { createFileRoute } from '@tanstack/react-router';

import { StaffDetailPage } from '@/features/users/pages/staff-detail-page';

export const Route = createFileRoute('/dashboard/users/staff/$id')({
    component: RouteComponent,
});

function RouteComponent() {
    const { id = '' }: { id: string } = Route.useParams();
    return <StaffDetailPage id={id} />;
}
