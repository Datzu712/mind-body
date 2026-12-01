import { useMutation, useQueryClient } from '@tanstack/react-query';

import { routineKeys } from '@/features/routines/hooks/query-keys';
import type { RoutineDetail } from '@/features/routines/types';

/** Las mutations del builder devuelven el detalle actualizado: se escribe
 *  directo al cache (sin refetch) y se invalida la lista. */
export function useRoutineDetailMutation<TVars>(
    routineId: string,
    mutationFn: (vars: TVars) => Promise<RoutineDetail>,
) {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn,
        onSuccess: (detail) => {
            queryClient.setQueryData(routineKeys.detail(routineId), detail);
            void queryClient.invalidateQueries({ queryKey: routineKeys.all, exact: false, refetchType: 'none' });
        },
    });
}
