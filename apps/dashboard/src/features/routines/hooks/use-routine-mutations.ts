import { useMutation, useQueryClient } from '@tanstack/react-query';

import { createRoutine, deleteRoutine, updateRoutine } from '@/features/routines/api/routines';
import { routineKeys } from '@/features/routines/hooks/query-keys';
import { useRoutineDetailMutation } from '@/features/routines/hooks/use-routine-detail-mutation';
import type { CreateRoutineInput, UpdateRoutineInput } from '@/features/routines/types';

export function useCreateRoutine() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (data: CreateRoutineInput) => createRoutine(data),
        onSuccess: (detail) => {
            queryClient.setQueryData(routineKeys.detail(detail.id), detail);
        },
    });
}

export function useUpdateRoutine(routineId: string) {
    return useRoutineDetailMutation(routineId, async (data: UpdateRoutineInput) => updateRoutine(routineId, data));
}

export function useDeleteRoutine() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (routineId: string) => deleteRoutine(routineId),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: routineKeys.all });
        },
    });
}
