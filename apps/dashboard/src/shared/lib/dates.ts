import { format } from 'date-fns';
import { es } from 'date-fns/locale';

/** A `Date` as the local calendar day, `YYYY-MM-DD`. */
export function toIsoDate(date: Date): string {
    return format(date, 'yyyy-MM-dd');
}

/**
 * Parses a `YYYY-MM-DD` as local midnight. A bare date string is parsed as UTC
 * midnight, which renders as the day before anywhere west of Greenwich (the gym
 * runs at UTC-6); pinning the time part forces the local reading.
 */
export function parseLocalDate(iso: string): Date {
    return new Date(`${iso}T00:00:00`);
}

// Spanish display formats for a `YYYY-MM-DD` calendar day.
export const fmtLongDate = (iso: string) => format(parseLocalDate(iso), "d 'de' MMM yyyy", { locale: es });
export const fmtShortDate = (iso: string) => format(parseLocalDate(iso), 'd MMM', { locale: es });
export const fmtMonth = (iso: string) => format(parseLocalDate(iso), 'MMM', { locale: es });
export const fmtWeekday = (iso: string) => format(parseLocalDate(iso), 'EEE', { locale: es });
