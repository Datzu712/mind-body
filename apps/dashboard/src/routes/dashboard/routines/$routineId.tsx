import { createFileRoute } from '@tanstack/react-router';

import { RoutineBuilderPage } from '@/features/routines/pages/routine-builder-page';

export const Route = createFileRoute('/dashboard/routines/$routineId')({
    component: RouteComponent,
});

function RouteComponent() {
    const { routineId = '' }: { routineId: string } = Route.useParams();
    return <RoutineBuilderPage routineId={routineId} />;
}
