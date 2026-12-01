import { startOfMonth, subMonths } from 'date-fns';

import { toIsoDate } from '@/shared/lib/dates';

export const METRICS = [
    { key: 'weightKg', label: 'Peso', unit: 'kg' },
    { key: 'heightCm', label: 'Altura', unit: 'cm' },
    { key: 'bodyFatPercentage', label: 'Grasa', unit: '%' },
    { key: 'waistCm', label: 'Cintura', unit: 'cm' },
] as const;

export type MetricKey = (typeof METRICS)[number]['key'];

export const MEASUREMENT_PERIODS = [
    { key: '3m', label: '3M', months: 3 },
    { key: '6m', label: '6M', months: 6 },
    { key: '1y', label: '1A', months: 12 },
    { key: 'all', label: 'Todo', months: 0 },
] as const;

export type MeasurementPeriodKey = (typeof MEASUREMENT_PERIODS)[number]['key'];

export function measurementRange(periodKey: MeasurementPeriodKey): { from?: string; to: string } {
    const today = new Date();
    const to = toIsoDate(today);
    if (periodKey === 'all') return { to };
    const { months } = MEASUREMENT_PERIODS.find((p) => p.key === periodKey)!;
    const from = toIsoDate(startOfMonth(subMonths(today, months - 1)));
    return { from, to };
}

/** A negative delta is "good" for every metric except height, which is neutral. */
export function deltaTone(value: number | null, key: MetricKey): 'good' | 'bad' | 'neutral' {
    if (value == null || value === 0 || key === 'heightCm') return 'neutral';
    return value < 0 ? 'good' : 'bad';
}

export function fmtMetric(value: string | number | null, unit: string): string {
    if (value == null || value === '') return '—';
    const n = typeof value === 'string' ? Number(value) : value;
    if (Number.isNaN(n)) return '—';
    return `${n.toLocaleString('es-CR', { maximumFractionDigits: 1 })} ${unit}`;
}

export function fmtSignedDelta(value: number | null, unit: string): string {
    if (value == null) return '—';
    const sign = value > 0 ? '+' : '';
    return `${sign}${value.toLocaleString('es-CR', { maximumFractionDigits: 1 })} ${unit}`;
}
