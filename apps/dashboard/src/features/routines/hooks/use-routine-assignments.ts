import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { assignRoutine, fetchAssignedMembers } from '@/features/routines/api/routines';
import { routineKeys } from '@/features/routines/hooks/query-keys';

/** Quiénes tienen la rutina. Es la confirmación que queda en pantalla tras asignar. */
export function useAssignedMembers(routineId: string) {
    return useQuery({
        queryKey: routineKeys.members(routineId),
        queryFn: async () => fetchAssignedMembers(routineId),
    });
}

export function useAssignRoutine(routineId: string) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (memberId: string) => assignRoutine(routineId, memberId),
        // Faltaba: era la única mutación del módulo sin invalidar, así que tras
        // asignar no cambiaba nada en pantalla y parecía que no había pasado.
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: routineKeys.members(routineId) });
        },
    });
}
