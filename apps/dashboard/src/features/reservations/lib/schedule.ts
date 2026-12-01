// Helpers puros de fechas/formato — no dependen del mock; sobreviven al switch
// de backend tal cual.

import { addDays, addWeeks, format, startOfWeek } from 'date-fns';
import { es } from 'date-fns/locale';

import type { ClassSession, GymClass, WeekDay } from '@/features/reservations/types';

export const WEEK_DAYS: WeekDay[] = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

const DAY_ABBREV: Record<WeekDay, string> = {
    Lunes: 'Lun',
    Martes: 'Mar',
    Miércoles: 'Mié',
    Jueves: 'Jue',
    Viernes: 'Vie',
    Sábado: 'Sáb',
    Domingo: 'Dom',
};

/** La semana "actual" es la semana real en curso (lunes como inicio). */
const CURRENT_WEEK_START = startOfWeek(new Date(), { weekStartsOn: 1 });

export function weekStartForOffset(offset: number): Date {
    return addWeeks(CURRENT_WEEK_START, offset);
}

export function formatWeekLabel(weekStart: Date): string {
    const end = addDays(weekStart, 6);
    return `${format(weekStart, 'd MMM', { locale: es })} – ${format(end, 'd MMM yyyy', { locale: es })}`;
}

export function sessionStartDate(session: Pick<ClassSession, 'date' | 'startTime'>): Date {
    return new Date(`${session.date}T${session.startTime}:00`);
}

export function isPastSession(session: Pick<ClassSession, 'date' | 'startTime'>): boolean {
    return sessionStartDate(session).getTime() < Date.now();
}

const LATE_CANCEL_WINDOW_MS = 12 * 60 * 60 * 1000;

/** Cancelación tardía: la sesión inicia en menos de 12 h (contra la hora real). */
export function isLateCancellation(session: Pick<ClassSession, 'date' | 'startTime'>): boolean {
    const untilStart = sessionStartDate(session).getTime() - Date.now();
    return untilStart > 0 && untilStart < LATE_CANCEL_WINDOW_MS;
}

/** '18:30' → '6:30 p. m.' · '07:00' → '7 a. m.' */
export function formatTime12h(time: string): string {
    const [h, m] = time.split(':').map(Number);
    const suffix = h < 12 ? 'a. m.' : 'p. m.';
    const hour = h % 12 === 0 ? 12 : h % 12;
    return m > 0 ? `${hour}:${String(m).padStart(2, '0')} ${suffix}` : `${hour} ${suffix}`;
}

/** "Lun, Mié, Vie · 6 a. m. · 50 min" */
export function formatScheduleLabel(cls: Pick<GymClass, 'days' | 'time' | 'durationMin'>): string {
    const days = [...cls.days]
        .sort((a, b) => WEEK_DAYS.indexOf(a) - WEEK_DAYS.indexOf(b))
        .map((d) => DAY_ABBREV[d])
        .join(', ');
    return `${days} · ${formatTime12h(cls.time)} · ${cls.durationMin} min`;
}
