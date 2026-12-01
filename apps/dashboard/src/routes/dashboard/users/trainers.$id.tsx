import { createFileRoute } from '@tanstack/react-router';

import { UserDetailPage } from '@/features/users/pages/user-detail-page';

export const Route = createFileRoute('/dashboard/users/trainers/$id')({
    component: RouteComponent,
});

function RouteComponent() {
    const { id = '' }: { id: string } = Route.useParams();
    return <UserDetailPage id={id} profileType="TRAINER" />;
}
