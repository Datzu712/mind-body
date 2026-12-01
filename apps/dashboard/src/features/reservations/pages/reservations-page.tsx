import { WeekCalendarTab } from '@/features/reservations/components/week-calendar-tab';
import { DashboardHeader } from '@/shared/components/dashboard-header/dashboard-header';
import { PageHeader } from '@/shared/components/page-header';

export function ReservationsPage() {
    return (
        <>
            <DashboardHeader breadcrumbs={[{ label: 'Inicio', href: '/dashboard' }, { label: 'Reservas' }]} />
            <div className="flex-1 overflow-auto p-6">
                <PageHeader
                    title="Calendario de reservas"
                    description="Consulta las sesiones de la semana y gestiona reservas, asistencia y listas de espera."
                    className="mb-6"
                />
                <WeekCalendarTab />
            </div>
        </>
    );
}
