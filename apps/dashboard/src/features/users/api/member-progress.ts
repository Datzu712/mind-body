import type { DailyActivity, Measurement, MeasurementSummary } from '@/features/users/types';
import { apiFetch } from '@/shared/api/http-client';
import { toQueryString } from '@/shared/api/query-string';

export async function fetchMemberMeasurements(userId: string, from?: string, to?: string): Promise<Measurement[]> {
    return apiFetch<Measurement[]>(`/api/v1/users/${userId}/measurements${toQueryString({ from, to })}`);
}

export async function fetchMemberMeasurementSummary(userId: string): Promise<MeasurementSummary> {
    return apiFetch<MeasurementSummary>(`/api/v1/users/${userId}/measurements/summary`);
}

export async function fetchMemberActivity(userId: string, from: string, to: string): Promise<DailyActivity[]> {
    return apiFetch<DailyActivity[]>(`/api/v1/users/${userId}/activity/daily/range${toQueryString({ from, to })}`);
}
