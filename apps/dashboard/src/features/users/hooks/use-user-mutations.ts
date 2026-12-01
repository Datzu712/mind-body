import { useMutation, useQueryClient } from '@tanstack/react-query';

import {
    createProfile,
    updateMemberProfile,
    updateStaffProfile,
    updateTrainerProfile,
} from '@/features/users/api/profiles';
import { createUser, updateUser } from '@/features/users/api/users';
import { userKeys } from '@/features/users/hooks/query-keys';
import type {
    CreateProfileInput,
    CreateUserInput,
    UpdateMemberProfileInput,
    UpdateStaffProfileInput,
    UpdateTrainerProfileInput,
    UpdateUserInput,
} from '@/features/users/types';

export function useCreateUser() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (data: CreateUserInput) => createUser(data),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: userKeys.all });
        },
    });
}

export function useUpdateUser(id: string) {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (data: UpdateUserInput) => updateUser(id, data),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: userKeys.detail(id) });
            void queryClient.invalidateQueries({ queryKey: userKeys.all });
        },
    });
}

export function useCreateProfile(userId: string) {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (data: CreateProfileInput) => createProfile(userId, data),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: userKeys.detail(userId) });
            void queryClient.invalidateQueries({ queryKey: userKeys.all });
        },
    });
}

export function useUpdateMemberProfile(userId: string) {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (data: UpdateMemberProfileInput) => updateMemberProfile(userId, data),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: userKeys.detail(userId) });
        },
    });
}

export function useUpdateTrainerProfile(userId: string) {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (data: UpdateTrainerProfileInput) => updateTrainerProfile(userId, data),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: userKeys.detail(userId) });
        },
    });
}

export function useUpdateStaffProfile(userId: string) {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (data: UpdateStaffProfileInput) => updateStaffProfile(userId, data),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: userKeys.detail(userId) });
        },
    });
}
