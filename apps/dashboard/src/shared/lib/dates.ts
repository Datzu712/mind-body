import { format } from 'date-fns';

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
