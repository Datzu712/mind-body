import type { RoutineStatus } from '@/features/routines/types';

export const ROUTINE_STATUS_LABELS: Record<RoutineStatus, string> = {
    DRAFT: 'Borrador',
    ACTIVE: 'Activa',
    PAUSED: 'Pausada',
    FINISHED: 'Finalizada',
    ARCHIVED: 'Archivada',
};
