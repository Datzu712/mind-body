import type { TsePersonData } from '@/features/users/types';
import { apiFetch } from '@/shared/api/http-client';

export async function lookupTse(cedula: string): Promise<TsePersonData> {
    return apiFetch<TsePersonData>(`/api/v1/tse/${cedula}`);
}
