import { useNavigate } from '@tanstack/react-router';
import { ClipboardList, Loader2, Plus, Search } from 'lucide-react';
import { useState } from 'react';
import { sileo } from 'sileo';

import { ArchiveRunner } from '@/features/routines/components/archive-runner';
import { AssignRoutineDialog } from '@/features/routines/components/assign-routine-dialog';
import { RoutinesTable } from '@/features/routines/components/routines-table';
import { useCreateRoutine, useDeleteRoutine } from '@/features/routines/hooks/use-routine-mutations';
import { useRoutines } from '@/features/routines/hooks/use-routines';
import type { RoutineSummary, RoutinesFilters } from '@/features/routines/types';
import { ConfirmDialog } from '@/shared/components/confirm-dialog';
import { DashboardHeader } from '@/shared/components/dashboard-header/dashboard-header';
import { PageHeader } from '@/shared/components/page-header';
import { getErrorMessage } from '@/shared/lib/errors';
import { Button } from '@/shared/ui/button';
import { Card, CardContent } from '@/shared/ui/card';
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/shared/ui/empty';
import { Input } from '@/shared/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';

export function RoutinesPage() {
    const navigate = useNavigate();
    const [q, setQ] = useState('');
    const [status, setStatus] = useState<'ALL' | NonNullable<RoutinesFilters['status']>>('ALL');
    const filters: RoutinesFilters = {
        ...(q && { q }),
        ...(status !== 'ALL' && { status }),
    };
    const { data: routines, isLoading } = useRoutines(filters);
    const createRoutine = useCreateRoutine();
    const deleteRoutine = useDeleteRoutine();

    const [toAssign, setToAssign] = useState<RoutineSummary | null>(null);
    const [toArchive, setToArchive] = useState<RoutineSummary | null>(null);
    const [toDelete, setToDelete] = useState<RoutineSummary | null>(null);

    const openBuilder = (id: string) => {
        void navigate({ to: '/dashboard/routines/$routineId', params: { routineId: id } });
    };

    const handleCreate = () => {
        createRoutine
            .mutateAsync({})
            .then((created) => openBuilder(created.id))
            .catch((e: unknown) =>
                sileo.error({
                    title: 'No se pudo crear la rutina',
                    description: getErrorMessage(e),
                }),
            );
    };

    return (
        <>
            <DashboardHeader breadcrumbs={[{ label: 'Inicio', href: '/dashboard' }, { label: 'Rutinas' }]} />
            <div className="flex-1 overflow-auto p-6">
                <PageHeader
                    title="Rutinas"
                    description="Creá y gestioná las rutinas de entrenamiento del gimnasio."
                    className="mb-6"
                />

                <div className="mb-4 flex flex-wrap items-center gap-3">
                    <div className="relative w-full max-w-sm">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            placeholder="Buscar por nombre..."
                            value={q}
                            onChange={(e) => setQ(e.target.value)}
                            className="pl-9"
                        />
                    </div>
                    <Select value={status} onValueChange={(v) => setStatus(v as typeof status)}>
                        <SelectTrigger className="w-40">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="ALL">Todas</SelectItem>
                            <SelectItem value="DRAFT">Borradores</SelectItem>
                            <SelectItem value="ACTIVE">Activas</SelectItem>
                            <SelectItem value="ARCHIVED">Archivadas</SelectItem>
                        </SelectContent>
                    </Select>
                    <Button className="ml-auto" onClick={handleCreate} disabled={createRoutine.isPending}>
                        {createRoutine.isPending ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                            <Plus className="h-4 w-4" />
                        )}
                        Nueva rutina
                    </Button>
                </div>

                <Card className="border-border bg-card">
                    <CardContent className="p-0">
                        {isLoading ? (
                            <div className="flex items-center justify-center gap-2 p-10 text-muted-foreground">
                                <Loader2 className="h-4 w-4 animate-spin" /> Cargando rutinas...
                            </div>
                        ) : !routines?.length ? (
                            <Empty>
                                <EmptyHeader>
                                    <EmptyMedia variant="icon">
                                        <ClipboardList />
                                    </EmptyMedia>
                                    <EmptyTitle>Sin rutinas</EmptyTitle>
                                    <EmptyDescription>
                                        {q || status !== 'ALL'
                                            ? 'Ninguna rutina coincide con los filtros.'
                                            : 'Creá la primera rutina con "Nueva rutina".'}
                                    </EmptyDescription>
                                </EmptyHeader>
                            </Empty>
                        ) : (
                            <RoutinesTable
                                routines={routines}
                                onOpen={openBuilder}
                                onAssign={setToAssign}
                                onArchive={setToArchive}
                                onDelete={setToDelete}
                            />
                        )}
                    </CardContent>
                </Card>
            </div>

            {toAssign && (
                <AssignRoutineDialog
                    routineId={toAssign.id}
                    routineName={toAssign.name}
                    open
                    onOpenChange={(open) => !open && setToAssign(null)}
                />
            )}
            {toArchive && <ArchiveRunner routine={toArchive} onDone={() => setToArchive(null)} />}
            {toDelete && (
                <ConfirmDialog
                    open
                    onOpenChange={(open) => !open && setToDelete(null)}
                    title="Eliminar rutina"
                    description={`Se eliminará "${toDelete.name}". Esta acción no se puede deshacer desde la app.`}
                    confirmLabel="Eliminar"
                    variant="destructive"
                    onConfirm={() => {
                        deleteRoutine
                            .mutateAsync(toDelete.id)
                            .then(() => sileo.success({ title: 'Rutina eliminada' }))
                            .catch((e: unknown) =>
                                sileo.error({
                                    title: 'No se pudo eliminar',
                                    description: getErrorMessage(e),
                                }),
                            )
                            .finally(() => setToDelete(null));
                    }}
                />
            )}
        </>
    );
}
