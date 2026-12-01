import type { ProfileType, RecordStatus } from '@/features/users/types';

export const PROFILE_TYPES: ProfileType[] = ['MEMBER', 'TRAINER', 'STAFF'];

export const PROFILE_TYPE_LABELS: Record<ProfileType, string> = {
    MEMBER: 'Miembro',
    TRAINER: 'Entrenador',
    STAFF: 'Staff',
};

export const RECORD_STATUS_LABELS: Record<RecordStatus, string> = {
    ACTIVE: 'Activo',
    INACTIVE: 'Inactivo',
    ARCHIVED: 'Archivado',
};

export const RECORD_STATUS_BADGE_CLASS: Record<RecordStatus, string> = {
    ACTIVE: 'bg-success/20 text-success border-success/30',
    INACTIVE: 'bg-muted/50 text-muted-foreground border-border',
    ARCHIVED: 'bg-warning/20 text-warning border-warning/30',
};
