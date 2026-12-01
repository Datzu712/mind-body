import type { DailyActivity, Measurement, MeasurementSummary } from '@/features/users/types';
import { apiFetch } from '@/shared/api/http-client';

export async function fetchMemberMeasurements(userId: string, from?: string, to?: string): Promise<Measurement[]> {
    const params = new URLSearchParams();
    if (from) params.set('from', from);
    if (to) params.set('to', to);
    const qs = params.toString();
    return apiFetch<Measurement[]>(`/api/v1/users/${userId}/measurements${qs ? `?${qs}` : ''}`);
}

export async function fetchMemberMeasurementSummary(userId: string): Promise<MeasurementSummary> {
    return apiFetch<MeasurementSummary>(`/api/v1/users/${userId}/measurements/summary`);
}

export async function fetchMemberActivity(userId: string, from: string, to: string): Promise<DailyActivity[]> {
    return apiFetch<DailyActivity[]>(`/api/v1/users/${userId}/activity/daily/range?from=${from}&to=${to}`);
}
