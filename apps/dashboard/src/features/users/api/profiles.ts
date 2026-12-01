import type {
    CreateProfileInput,
    UpdateMemberProfileInput,
    UpdateStaffProfileInput,
    UpdateTrainerProfileInput,
    UserDetail,
} from '@/features/users/types';
import { apiFetch } from '@/shared/api/http-client';

export async function createProfile(userId: string, data: CreateProfileInput): Promise<UserDetail> {
    return apiFetch<UserDetail>(`/api/v1/users/${userId}/profiles`, {
        method: 'POST',
        body: JSON.stringify(data),
    });
}

export async function updateMemberProfile(userId: string, data: UpdateMemberProfileInput): Promise<UserDetail> {
    return apiFetch<UserDetail>(`/api/v1/users/${userId}/profiles/member`, {
        method: 'PUT',
        body: JSON.stringify(data),
    });
}

export async function updateTrainerProfile(userId: string, data: UpdateTrainerProfileInput): Promise<UserDetail> {
    return apiFetch<UserDetail>(`/api/v1/users/${userId}/profiles/trainer`, {
        method: 'PUT',
        body: JSON.stringify(data),
    });
}

export async function updateStaffProfile(userId: string, data: UpdateStaffProfileInput): Promise<UserDetail> {
    return apiFetch<UserDetail>(`/api/v1/users/${userId}/profiles/staff`, {
        method: 'PUT',
        body: JSON.stringify(data),
    });
}
