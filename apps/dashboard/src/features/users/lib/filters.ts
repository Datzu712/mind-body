import type { UsersFilterForm, UsersFilters } from '@/features/users/types';

export const DEFAULT_USERS_FILTER_FORM: UsersFilterForm = {
    profile: 'ALL',
    status: 'ALL',
    name: '',
    email: '',
    phone: '',
    dni: '',
};

export function countActiveFilters(f: UsersFilterForm): number {
    return [
        f.profile !== 'ALL',
        f.status !== 'ALL',
        f.name !== '',
        f.email !== '',
        f.phone !== '',
        f.dni !== '',
    ].filter(Boolean).length;
}

export function toApiFilters(f: UsersFilterForm): UsersFilters {
    return {
        name: f.name || undefined,
        email: f.email || undefined,
        phone: f.phone || undefined,
        dni: f.dni || undefined,
        profile: f.profile !== 'ALL' ? f.profile : undefined,
        status: f.status !== 'ALL' ? f.status : undefined,
    };
}
