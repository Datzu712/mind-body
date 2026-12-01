import { createFileRoute } from '@tanstack/react-router';

import { MemberDetailPage } from '@/features/users/pages/member-detail-page';

export const Route = createFileRoute('/dashboard/users/members/$id')({
    component: RouteComponent,
});

function RouteComponent() {
    const { id = '' }: { id: string } = Route.useParams();
    return <MemberDetailPage id={id} />;
}
