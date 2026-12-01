import { UserX, AlertTriangle } from 'lucide-react';

import { UserProfileDetail } from '@/features/users/components/user-profile-detail';
import { UserProfileDetailSkeleton, UserProfileMessage } from '@/features/users/components/user-profile-states';
import { useUser } from '@/features/users/hooks/use-users';
import { ApiError } from '@/shared/api/http-client';
import { DashboardHeader } from '@/shared/components/dashboard-header/dashboard-header';
import { PageHeader } from '@/shared/components/page-header';

function crumbs(last: string) {
    return [
        { label: 'Mind & Body', href: '/dashboard' },
        { label: 'Usuarios', href: '/dashboard/users' },
        { label: last },
    ];
}

export function TrainerDetailPage({ id }: { id: string }) {
    // `useUser` is disabled for an empty id, so it can run before the early return.
    const { data: user, isLoading, error } = useUser(id);

    if (!id) {
        return <></>;
    }

    if (isLoading) {
        return (
            <>
                <DashboardHeader breadcrumbs={crumbs('Cargando...')} />
                <div className="flex-1 overflow-auto p-6">
                    <UserProfileDetailSkeleton />
                </div>
            </>
        );
    }

    if (error || !user) {
        const notFound = error instanceof ApiError && error.status === 404;
        return (
            <>
                <DashboardHeader breadcrumbs={crumbs(notFound ? 'No encontrado' : 'Error')} />
                <div className="flex-1 overflow-auto p-6">
                    <UserProfileMessage
                        icon={notFound ? UserX : AlertTriangle}
                        title={notFound ? 'Usuario no encontrado' : 'No se pudo cargar el usuario'}
                        description={
                            notFound
                                ? 'El usuario no existe o fue eliminado.'
                                : 'Ocurrió un error al cargar los datos. Reintentá más tarde.'
                        }
                    />
                </div>
            </>
        );
    }

    return (
        <>
            <DashboardHeader
                breadcrumbs={[
                    { label: 'Mind & Body', href: '/dashboard' },
                    { label: 'Usuarios', href: '/dashboard/users' },
                    { label: user.fullName },
                    { label: 'Entrenador' },
                ]}
            />
            <div className="flex-1 overflow-auto p-6">
                <PageHeader title="Perfil de entrenador" className="mb-6" />
                <UserProfileDetail user={user} profileType="TRAINER" />
            </div>
        </>
    );
}
