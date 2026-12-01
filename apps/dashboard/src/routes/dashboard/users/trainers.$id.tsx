import { createFileRoute } from '@tanstack/react-router';

import { TrainerDetailPage } from '@/features/users/pages/trainer-detail-page';

export const Route = createFileRoute('/dashboard/users/trainers/$id')({
    component: RouteComponent,
});

function RouteComponent() {
    const { id = '' }: { id: string } = Route.useParams();
    return <TrainerDetailPage id={id} />;
}
