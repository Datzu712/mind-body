import type { ForgeMessage } from '@/features/routines/types';
import { apiFetch } from '@/shared/api/http-client';

/** Saved Forge conversation for a routine (the real memory lives in the backend). */
export async function fetchForgeHistory(routineId: string): Promise<ForgeMessage[]> {
    return apiFetch<ForgeMessage[]>(`/api/v1/routines/${routineId}/forge/history`);
}

/** Clears Forge's memory for a routine. */
export async function clearForgeHistory(routineId: string): Promise<void> {
    await apiFetch(`/api/v1/routines/${routineId}/forge/history`, { method: 'DELETE' });
}
