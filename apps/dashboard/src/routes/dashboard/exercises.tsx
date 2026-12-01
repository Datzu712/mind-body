import { createFileRoute } from '@tanstack/react-router';

import { ExercisesPage } from '@/features/exercises/pages/exercises-page';

export const Route = createFileRoute('/dashboard/exercises')({
    component: ExercisesPage,
});
