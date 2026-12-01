import { useAuth } from '@/features/auth/hooks/use-auth';
import { isManagementRole } from '@/features/auth/lib/roles';

/** Whether the signed-in user holds a management role (ADMIN/STAFF): create, edit and delete. */
export function useCanManage(): boolean {
    const { user } = useAuth();
    return isManagementRole(user?.roles);
}
