import {
    addExercise,
    removeExerciseItem,
    reorderExercises,
    updateExerciseItem,
} from '@/features/routines/api/routines';
import { useRoutineDetailMutation } from '@/features/routines/hooks/use-routine-detail-mutation';
import type { AddExerciseInput, UpdateExerciseItemInput } from '@/features/routines/types';

export function useAddExercise(routineId: string) {
    return useRoutineDetailMutation(routineId, async (data: AddExerciseInput) => addExercise(routineId, data));
}

export function useUpdateExerciseItem(routineId: string) {
    return useRoutineDetailMutation(routineId, async (data: UpdateExerciseItemInput) =>
        updateExerciseItem(routineId, data),
    );
}

export function useRemoveExerciseItem(routineId: string) {
    return useRoutineDetailMutation(routineId, async (itemId: string) => removeExerciseItem(routineId, itemId));
}

export function useReorderExercises(routineId: string) {
    return useRoutineDetailMutation(routineId, async (itemIds: string[]) => reorderExercises(routineId, itemIds));
}
