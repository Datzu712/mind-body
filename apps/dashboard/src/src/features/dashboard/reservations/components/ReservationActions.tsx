import { CalendarClock, MoreHorizontal, UserCheck, UserX, XCircle } from 'lucide-react';
import { useState } from 'react';
import { sileo } from 'sileo';

import { useAuth } from '@/features/auth/hooks/use-auth';
import { isManagementRole } from '@/features/auth/lib/roles';
import { ConfirmDialog } from '@/shared/components/confirm-dialog';
import { Button } from '@/shared/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu';
import { RescheduleDialog } from '@/src/features/dashboard/reservations/components/RescheduleDialog';
import { useCancelReservation, useMarkAttendance } from '@/src/features/dashboard/reservations/hooks';
import type { ClassSession, Reservation } from '@/src/features/dashboard/reservations/types';
import { isLateCancellation, isPastSession } from '@/src/features/dashboard/reservations/utils';

interface ReservationActionsProps {
    reservation: Reservation;
    session: ClassSession;
}

/**
 * Menú ⋯ de una reserva. Sesión futura: reprogramar / cancelar (reservas
 * vigentes). Sesión pasada: marcar asistencia (permite corregir). Todas las
 * acciones son ítems de menú con el nombre del miembro en el feedback, para
 * evitar cambios accidentales sobre la fila equivocada.
 */
export function ReservationActions({ reservation, session }: ReservationActionsProps) {
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [rescheduleOpen, setRescheduleOpen] = useState(false);
    // Asistencia, cancelación y reprogramación son ADMIN/STAFF en la API; el
    // TRAINER solo consulta el roster.
    const { user: authUser } = useAuth();
    const canManage = isManagementRole(authUser?.roles);
    const cancelReservation = useCancelReservation();
    const markAttendanceMutation = useMarkAttendance();

    const past = isPastSession(session);

    if (!canManage) return null;
    if (session.status === 'cancelada') return null;
    if (reservation.status === 'cancelada') return null;
    if (!past && reservation.status !== 'confirmada') return null;

    const late = isLateCancellation(session);

    const markAttendance = (attended: boolean) => {
        void markAttendanceMutation.mutateAsync({ id: reservation.id, attended }).then(() => {
            sileo.success({
                title: `${reservation.memberName} marcado como "${attended ? 'Asistió' : 'Faltó'}"`,
            });
        });
    };

    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        aria-label={`Acciones para la reserva de ${reservation.memberName}`}
                    >
                        <MoreHorizontal className="h-4 w-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-auto min-w-44 whitespace-nowrap bg-popover border-border">
                    {past ? (
                        <>
                            <DropdownMenuItem
                                className="cursor-pointer"
                                disabled={reservation.status === 'asistio'}
                                onClick={() => markAttendance(true)}
                            >
                                <UserCheck className="mr-2 h-4 w-4" />
                                Marcar asistió
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                className="cursor-pointer"
                                disabled={reservation.status === 'falto'}
                                onClick={() => markAttendance(false)}
                            >
                                <UserX className="mr-2 h-4 w-4" />
                                Marcar faltó
                            </DropdownMenuItem>
                        </>
                    ) : (
                        <>
                            <DropdownMenuItem className="cursor-pointer" onClick={() => setRescheduleOpen(true)}>
                                <CalendarClock className="mr-2 h-4 w-4" />
                                Reprogramar
                            </DropdownMenuItem>
                            <DropdownMenuSeparator className="bg-border" />
                            <DropdownMenuItem
                                className="cursor-pointer text-destructive focus:text-destructive"
                                onClick={() => setConfirmOpen(true)}
                            >
                                <XCircle className="mr-2 h-4 w-4" />
                                Cancelar reserva
                            </DropdownMenuItem>
                        </>
                    )}
                </DropdownMenuContent>
            </DropdownMenu>

            <ConfirmDialog
                open={confirmOpen}
                onOpenChange={setConfirmOpen}
                title="Cancelar reserva"
                description={
                    late
                        ? `La sesión de ${reservation.memberName} inicia en menos de 12 horas: la cancelación tardía se registrará como "Faltó".`
                        : `¿Cancelar la reserva de ${reservation.memberName}? El cupo quedará disponible.`
                }
                confirmLabel="Cancelar reserva"
                variant="destructive"
                onConfirm={() => {
                    void cancelReservation.mutateAsync(reservation.id).then((result) => {
                        sileo.warning({
                            title: result.registeredAsNoShow
                                ? `Cancelación tardía: ${reservation.memberName} quedó como "Faltó"`
                                : `Reserva de ${reservation.memberName} cancelada`,
                        });
                    });
                    setConfirmOpen(false);
                }}
            />

            <RescheduleDialog open={rescheduleOpen} onOpenChange={setRescheduleOpen} reservation={reservation} />
        </>
    );
}
