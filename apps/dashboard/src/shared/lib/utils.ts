import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

import { parseLocalDate } from '@/shared/lib/dates';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function formatDate(raw: string | null | undefined): string {
    if (!raw) return '—';
    // A bare 'YYYY-MM-DD' is a calendar day: read it as local midnight, not UTC.
    const date = /^\d{4}-\d{2}-\d{2}$/.test(raw) ? parseLocalDate(raw) : new Date(raw);
    if (isNaN(date.getTime())) return raw;
    return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function getInitials(name: string): string {
    return name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word[0])
        .join('')
        .toUpperCase();
}

export function hasChanges<T extends object>(current: Partial<T>, original: T): boolean {
    const keys = Object.keys(current) as Array<keyof T>;
    for (const key of keys) {
        if ((current[key] ?? '') !== (original[key] ?? '')) return true;
    }
    return false;
}
