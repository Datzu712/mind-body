import { ClassManagementTab } from '@/features/reservations/components/class-management-tab';
import { DashboardHeader } from '@/shared/components/dashboard-header/dashboard-header';
import { PageHeader } from '@/shared/components/page-header';

export function ClassesPage() {
    return (
        <>
            <DashboardHeader breadcrumbs={[{ label: 'Inicio', href: '/dashboard' }, { label: 'Clases' }]} />
            <div className="flex-1 overflow-auto p-6">
                <PageHeader
                    title="Clases"
                    description="Gestiona el catálogo de clases, horarios y cupos."
                    className="mb-6"
                />
                <ClassManagementTab />
            </div>
        </>
    );
}
