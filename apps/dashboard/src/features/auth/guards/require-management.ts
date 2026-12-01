import { redirect } from '@tanstack/react-router';

import { isManagementRole } from '@/features/auth/lib/roles';
import type { AuthUser } from '@/features/auth/types';

/** `beforeLoad` guard for ADMIN/STAFF-only screens: anyone else goes back to the dashboard home. */
export function requireManagement(user: AuthUser): void {
    if (!isManagementRole(user.roles)) {
        // eslint-disable-next-line @typescript-eslint/only-throw-error
        throw redirect({ to: '/dashboard' });
    }
}
