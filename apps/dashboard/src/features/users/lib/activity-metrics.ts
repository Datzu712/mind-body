import { startOfWeek, subDays } from 'date-fns';

import { toIsoDate } from '@/shared/lib/dates';

export const ACTIVITY_METRICS = [
    { key: 'steps', label: 'Pasos' },
    { key: 'caloriesTotal', label: 'Calorías' },
    { key: 'activeMinutes', label: 'Min. activos' },
    { key: 'exerciseCount', label: 'Ejercicios' },
] as const;

export type ActivityMetricKey = (typeof ACTIVITY_METRICS)[number]['key'];

export const ACTIVITY_PERIODS = [
    { key: 'week', label: 'Semana', days: 7 },
    { key: 'month', label: 'Mes', days: 30 },
    { key: '3months', label: '3 meses', days: 90 },
] as const;

export type ActivityPeriodKey = (typeof ACTIVITY_PERIODS)[number]['key'];

export function activityRange(periodKey: ActivityPeriodKey): { from: string; to: string } {
    const today = new Date();
    const to = toIsoDate(today);
    if (periodKey === 'week') {
        return { from: toIsoDate(startOfWeek(today, { weekStartsOn: 1 })), to };
    }
    const { days } = ACTIVITY_PERIODS.find((p) => p.key === periodKey)!;
    return { from: toIsoDate(subDays(today, days - 1)), to };
}
