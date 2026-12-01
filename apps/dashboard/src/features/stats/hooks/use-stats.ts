import { useQuery } from '@tanstack/react-query';

import {
    fetchPopularClasses,
    fetchRecentReservations,
    fetchReservationsTrend,
    fetchStatsOverview,
} from '@/features/stats/api/stats';
import { statsKeys } from '@/features/stats/hooks/query-keys';

// The home is a glanceable summary, not a live monitor: a minute of staleness is
// fine and keeps every card from refetching on each tab focus.
const STALE_TIME = 60_000;

export function useStatsOverview() {
    return useQuery({
        queryKey: statsKeys.overview,
        queryFn: fetchStatsOverview,
        staleTime: STALE_TIME,
    });
}

export function useReservationsTrend(weeks = 8) {
    return useQuery({
        queryKey: statsKeys.reservationsTrend(weeks),
        queryFn: async () => fetchReservationsTrend(weeks),
        staleTime: STALE_TIME,
    });
}

export function usePopularClasses(limit = 5, days = 30) {
    return useQuery({
        queryKey: statsKeys.popularClasses(limit, days),
        queryFn: async () => fetchPopularClasses(limit, days),
        staleTime: STALE_TIME,
    });
}

export function useRecentReservations(limit = 8) {
    return useQuery({
        queryKey: statsKeys.recentReservations(limit),
        queryFn: async () => fetchRecentReservations(limit),
        staleTime: STALE_TIME,
    });
}
