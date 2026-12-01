import { useMutation, useQuery } from '@tanstack/react-query';

import {
    createClass,
    deleteClass,
    fetchClasses,
    fetchTrainers,
    setClassStatus,
    updateClass,
} from '@/features/reservations/api/classes';
import { reservationKeys } from '@/features/reservations/hooks/query-keys';
import { useInvalidateReservations } from '@/features/reservations/hooks/use-invalidate-reservations';
import type { ClassFormData, ClassStatus } from '@/features/reservations/types';

export function useGymClasses() {
    return useQuery({ queryKey: reservationKeys.classes, queryFn: async () => fetchClasses() });
}

// GET /classes/trainer-options es ADMIN/STAFF en la API: `enabled` permite que
// el llamador se salte el request cuando el rol no puede consultarlo.
export function useTrainers(enabled = true) {
    return useQuery({ queryKey: reservationKeys.trainers, queryFn: async () => fetchTrainers(), enabled });
}

export function useCreateClass() {
    const invalidate = useInvalidateReservations();
    return useMutation({ mutationFn: async (dto: ClassFormData) => createClass(dto), onSuccess: invalidate });
}

export function useUpdateClass() {
    const invalidate = useInvalidateReservations();
    return useMutation({
        mutationFn: async ({ id, dto, version }: { id: string; dto: ClassFormData; version: number }) =>
            updateClass(id, dto, version),
        onSuccess: invalidate,
    });
}

export function useSetClassStatus() {
    const invalidate = useInvalidateReservations();
    return useMutation({
        mutationFn: async ({ id, status, version }: { id: string; status: ClassStatus; version: number }) =>
            setClassStatus(id, status, version),
        onSuccess: invalidate,
    });
}

export function useDeleteClass() {
    const invalidate = useInvalidateReservations();
    return useMutation({
        mutationFn: async ({ id, version }: { id: string; version: number }) => deleteClass(id, version),
        onSuccess: invalidate,
    });
}
