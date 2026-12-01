import type { UsersFilters } from '@/features/users/components/users-filter-sheet';
import type { UsersFilters as ApiFilters } from '@/features/users/types';

export function countActiveFilters(f: UsersFilters): number {
    return [
        f.profile !== 'ALL',
        f.status !== 'ALL',
        f.name !== '',
        f.email !== '',
        f.phone !== '',
        f.dni !== '',
    ].filter(Boolean).length;
}

export function toApiFilters(f: UsersFilters): ApiFilters {
    return {
        name: f.name || undefined,
        email: f.email || undefined,
        phone: f.phone || undefined,
        dni: f.dni || undefined,
        profile: f.profile !== 'ALL' ? f.profile : undefined,
        status: f.status !== 'ALL' ? f.status : undefined,
    };
}
