import { sileo } from 'sileo';

import { useUpdateRoutine } from '@/features/routines/hooks/use-routine-mutations';
import type { RoutineSummary } from '@/features/routines/types';
import { ConfirmDialog } from '@/shared/components/confirm-dialog';
import { getErrorMessage } from '@/shared/lib/errors';

/** El archivar cambia status; se maneja en una fila aparte para poder usar
 *  useUpdateRoutine (que necesita el id fijo) sin hooks condicionales. */
export function ArchiveRunner({ routine, onDone }: { routine: RoutineSummary; onDone: () => void }) {
    const update = useUpdateRoutine(routine.id);
    return (
        <ConfirmDialog
            open
            onOpenChange={(open) => !open && onDone()}
            title="Archivar rutina"
            description={`"${routine.name}" dejará de estar disponible para asignaciones nuevas.`}
            confirmLabel="Archivar"
            onConfirm={() => {
                update
                    .mutateAsync({ status: 'ARCHIVED' })
                    .then(() => sileo.success({ title: 'Rutina archivada' }))
                    .catch((e: unknown) =>
                        sileo.error({
                            title: 'No se pudo archivar',
                            description: getErrorMessage(e),
                        }),
                    )
                    .finally(onDone);
            }}
        />
    );
}
