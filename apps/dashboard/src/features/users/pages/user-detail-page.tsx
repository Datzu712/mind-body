import { UserX, AlertTriangle } from 'lucide-react';

import { UserProfileDetail } from '@/features/users/components/user-profile-detail';
import { UserProfileDetailSkeleton, UserProfileMessage } from '@/features/users/components/user-profile-states';
import { useUser } from '@/features/users/hooks/use-users';
import { PROFILE_TYPE_LABELS } from '@/features/users/lib/labels';
import type { ProfileType } from '@/features/users/types';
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

const PAGE_TITLES: Record<ProfileType, string> = {
    MEMBER: 'Perfil de miembro',
    TRAINER: 'Perfil de entrenador',
    STAFF: 'Perfil de staff',
};

/** Detail page of a user seen through one of their profiles (member, trainer or staff). */
export function UserDetailPage({ id, profileType }: { id: string; profileType: ProfileType }) {
    const { data: user, isLoading, error } = useUser(id);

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
                    { label: PROFILE_TYPE_LABELS[profileType] },
                ]}
            />
            <div className="flex-1 overflow-auto p-6">
                <PageHeader title={PAGE_TITLES[profileType]} className="mb-6" />
                <UserProfileDetail user={user} profileType={profileType} />
            </div>
        </>
    );
}
