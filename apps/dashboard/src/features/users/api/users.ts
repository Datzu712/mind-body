import type {
    CreateUserInput,
    PaginatedResponse,
    UpdateUserInput,
    UserBase,
    UserDetail,
    UsersFilters,
} from '@/features/users/types';
import { apiFetch } from '@/shared/api/http-client';
import { toQueryString } from '@/shared/api/query-string';

export async function fetchUsers(filters: UsersFilters): Promise<PaginatedResponse<UserBase>> {
    return apiFetch<PaginatedResponse<UserBase>>(`/api/v1/users${toQueryString({ ...filters })}`);
}

export async function fetchUser(id: string): Promise<UserDetail> {
    return apiFetch<UserDetail>(`/api/v1/users/${id}`);
}

export async function createUser(data: CreateUserInput): Promise<UserDetail> {
    return apiFetch<UserDetail>('/api/v1/users', {
        method: 'POST',
        body: JSON.stringify(data),
    });
}

export async function updateUser(id: string, data: UpdateUserInput): Promise<UserDetail> {
    return apiFetch<UserDetail>(`/api/v1/users/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
    });
}
