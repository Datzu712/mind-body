import type {
    CreateUserInput,
    PaginatedResponse,
    UpdateUserInput,
    UserBase,
    UserDetail,
    UsersFilters,
} from '@/features/users/types';
import { apiFetch } from '@/shared/api/http-client';

export async function fetchUsers(filters: UsersFilters): Promise<PaginatedResponse<UserBase>> {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(filters)) {
        if (value !== undefined && value !== '') {
            params.set(key, String(value));
        }
    }
    const qs = params.toString();
    return apiFetch<PaginatedResponse<UserBase>>(`/api/v1/users${qs ? `?${qs}` : ''}`);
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
