import { useQuery } from '@tanstack/react-query';

import {
    fetchMemberActivity,
    fetchMemberMeasurementSummary,
    fetchMemberMeasurements,
} from '@/features/users/api/member-progress';
import { memberProgressKeys } from '@/features/users/hooks/query-keys';

/** Measurements for a member within an optional [from, to] date range (newest first). */
export function useMemberMeasurements(userId: string, from?: string, to?: string, options?: { enabled?: boolean }) {
    return useQuery({
        queryKey: memberProgressKeys.measurements(userId, from, to),
        queryFn: async () => fetchMemberMeasurements(userId, from, to),
        enabled: !!userId && (options?.enabled ?? true),
    });
}

/** First-vs-latest comparison summary for a member's measurements. */
export function useMemberMeasurementSummary(userId: string) {
    return useQuery({
        queryKey: memberProgressKeys.summary(userId),
        queryFn: async () => fetchMemberMeasurementSummary(userId),
        enabled: !!userId,
    });
}

/** Daily activity summaries for a member within a [from, to] date range (newest first). */
export function useMemberActivity(userId: string, from: string, to: string) {
    return useQuery({
        queryKey: memberProgressKeys.activity(userId, from, to),
        queryFn: async () => fetchMemberActivity(userId, from, to),
        enabled: !!userId && !!from && !!to,
    });
}
