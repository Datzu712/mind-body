export type RoutineStatus = 'DRAFT' | 'ACTIVE' | 'PAUSED' | 'FINISHED' | 'ARCHIVED';

export interface RoutineExerciseItem {
    /** Id de la fila routine_exercises (itemId para editar/quitar/reordenar). */
    id: string;
    exerciseId: string;
    displayOrder: number;
    sets: number | null;
    reps: string | null;
    notes: string | null;
    exercise: {
        name: string;
        bodyPart: string | null;
        equipment: string | null;
        target: string | null;
        gifUrl: string | null;
        imageUrl: string | null;
    };
}

export interface RoutineDetail {
    id: string;
    name: string;
    objective: string | null;
    status: RoutineStatus;
    createdByName: string | null;
    createdAt: string;
    updatedAt: string;
    exercises: RoutineExerciseItem[];
}

export interface RoutineSummary {
    id: string;
    name: string;
    objective: string | null;
    status: RoutineStatus;
    createdByName: string | null;
    exerciseCount: number;
    updatedAt: string;
}

export interface RoutinesFilters {
    q?: string;
    status?: 'DRAFT' | 'ACTIVE' | 'ARCHIVED';
}

export interface AssignedMember {
    memberId: string;
    fullName: string;
    /** 'YYYY-MM-DD'. */
    assignedAt: string;
}

/** TEMPORAL (métricas de prueba): detalle del turno que reporta el backend. */
export interface ForgeTurnMeta {
    inputTokens: number;
    outputTokens: number;
    cachedInputTokens: number;
    reasoningTokens: number;
    steps: number;
    toolCalls: number;
    durationMs: number;
    finishReason: string | null;
    modelId: string;
}

export interface ForgeMessage {
    role: 'user' | 'assistant';
    content: string;
    /** Presente solo en respuestas de turnos vivos de esta sesión. */
    meta?: ForgeTurnMeta;
}

/** TEMPORAL (métricas de prueba): acumulado de tokens de la sesión de UI. */
export interface ForgeSessionUsage {
    inputTokens: number;
    outputTokens: number;
    cachedInputTokens: number;
    turns: number;
    modelId: string | null;
}

export interface CreateRoutineInput {
    name?: string;
    objective?: string;
}

export interface UpdateRoutineInput {
    name?: string;
    objective?: string | null;
    status?: 'DRAFT' | 'ACTIVE' | 'ARCHIVED';
}

export interface AddExerciseInput {
    exerciseId: string;
    sets?: number;
    reps?: string;
    notes?: string;
}

export interface UpdateExerciseItemInput {
    itemId: string;
    sets?: number | null;
    reps?: string | null;
    notes?: string | null;
}
