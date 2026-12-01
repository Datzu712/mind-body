import { ActivityFeed } from '@/features/stats/components/activity-feed';
import { ReservationsTrendChart, ClassPopularityChart } from '@/features/stats/components/dashboard-charts';
import { QuickActions } from '@/features/stats/components/quick-actions';
import { useStatsOverview } from '@/features/stats/hooks/use-stats';
import type { StatsOverview } from '@/features/stats/types';
import { DashboardHeader } from '@/shared/components/dashboard-header/dashboard-header';
import { KPICard } from '@/shared/components/kpi-card';
import { PageHeader } from '@/shared/components/page-header';

/**
 * Every card maps to a live query. There is deliberately no revenue KPI: payments
 * happen in person and the system never records money, so any figure here would
 * be invented.
 */
const KPIS: Array<{ key: keyof StatsOverview; label: string; icon: string }> = [
    { key: 'activeMembers', label: 'Miembros activos', icon: 'users' },
    { key: 'reservationsToday', label: 'Reservas hoy', icon: 'calendar' },
    { key: 'sessionsToday', label: 'Sesiones hoy', icon: 'calendar' },
    { key: 'activeClasses', label: 'Clases activas', icon: 'dumbbell' },
    { key: 'internalUsers', label: 'Usuarios internos', icon: 'user-cog' },
    { key: 'noShowsLast7Days', label: 'No-shows (7 días)', icon: 'alert' },
];

// TODO(memberships): add "Por vencer (7 días)" and "Vencidas" once the memberships
// module exposes them. Those are the cards that tell staff who to chase in person.

export function HomePage() {
    const { data, isLoading, isError } = useStatsOverview();

    return (
        <>
            <DashboardHeader breadcrumbs={[{ label: 'Mind & Body', href: '/dashboard' }, { label: 'Dashboard' }]} />
            <div className="flex-1 overflow-auto p-6">
                <PageHeader
                    title="Dashboard"
                    description="Bienvenido al panel de administración de Mind & Body"
                    className="mb-6"
                />

                {isError && (
                    <div className="mb-6 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                        No se pudieron cargar las métricas. Recarga la página o inténtalo más tarde.
                    </div>
                )}

                {/* KPI Cards */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 mb-6">
                    {KPIS.map((kpi) =>
                        isLoading ? (
                            <div key={kpi.key} className="h-[118px] animate-pulse rounded-xl bg-muted/40" />
                        ) : (
                            <KPICard
                                key={kpi.key}
                                label={kpi.label}
                                value={data ? data[kpi.key].toLocaleString('es-CR') : '—'}
                                icon={kpi.icon}
                            />
                        ),
                    )}
                </div>

                {/* Charts Row */}
                <div className="grid gap-6 lg:grid-cols-2 mb-6">
                    <ReservationsTrendChart />
                    <ClassPopularityChart />
                </div>

                {/* Quick Actions & Activity */}
                <div className="grid gap-6 lg:grid-cols-2">
                    <QuickActions />
                    <ActivityFeed />
                </div>
            </div>
        </>
    );
}
