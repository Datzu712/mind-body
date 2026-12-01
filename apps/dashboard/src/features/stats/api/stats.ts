import type {
    PopularClassPoint,
    RecentReservation,
    StatsOverview,
    WeeklyReservationPoint,
} from '@/features/stats/types';
import { apiFetch } from '@/shared/api/http-client';

export async function fetchStatsOverview(): Promise<StatsOverview> {
    return apiFetch<StatsOverview>('/api/v1/stats/overview');
}

export async function fetchReservationsTrend(weeks: number): Promise<WeeklyReservationPoint[]> {
    return apiFetch<WeeklyReservationPoint[]>(`/api/v1/stats/reservations-trend?weeks=${weeks}`);
}

export async function fetchPopularClasses(limit: number, days: number): Promise<PopularClassPoint[]> {
    return apiFetch<PopularClassPoint[]>(`/api/v1/stats/popular-classes?limit=${limit}&days=${days}`);
}

export async function fetchRecentReservations(limit: number): Promise<RecentReservation[]> {
    return apiFetch<RecentReservation[]>(`/api/v1/stats/recent-reservations?limit=${limit}`);
}
