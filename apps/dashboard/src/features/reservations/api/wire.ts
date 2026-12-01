// Contrato wire del API de clases/sesiones/reservas (apps/restapi) y su mapeo
// al dominio en español que consumen los componentes (inglés/UTC/ISO weekdays →
// dominio). Las llamadas viven en classes.ts, sessions.ts y reservations.ts.

import { WEEK_DAYS } from '@/features/reservations/lib/schedule';
import type {
    ClassFormData,
    GymClass,
    Reservation,
    ReservationStatus,
    SessionOccupancy,
    WeekDay,
} from '@/features/reservations/types';
import { toIsoDate } from '@/shared/lib/dates';

// ── Tipos wire (subconjunto que consume el dashboard) ───────────────────────

export interface ApiClassSeries {
    id: string;
    name: string;
    description: string;
    trainerId: string;
    trainerName: string;
    weekdays: number[];
    localStartTime: string;
    durationMinutes: number;
    capacity: number;
    allowWaitlist: boolean;
    startsOn: string;
    status: 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';
    version: number;
}

export interface ApiSession {
    id: string;
    classId: string;
    className: string;
    trainerId: string;
    trainerName: string;
    localDate: string;
    startTime: string;
    endTime: string;
    capacity: number;
    booked: number;
    availableSpots: number;
    status: 'SCHEDULED' | 'CANCELLED';
    version: number;
}

export type ApiReservationStatus = 'CONFIRMED' | 'ATTENDED' | 'NO_SHOW' | 'CANCELLED';

export interface ApiReservation {
    id: string;
    status: ApiReservationStatus;
    session: { id: string };
    createdAt: string;
}

export interface ApiRosterEntry {
    reservation: ApiReservation;
    member: { id: string; name: string };
}

export interface ApiMutationImpact {
    affectedSessions: number;
    affectedReservations: number;
    cancelledReservations: number;
}

// ── Mapeos wire ↔ dominio ───────────────────────────────────────────────────

/** ISO weekday (1=Lunes … 7=Domingo) ↔ nombre en español. */
export const isoToWeekDay = (iso: number): WeekDay => WEEK_DAYS[iso - 1];
export const weekDayToIso = (day: WeekDay): number => WEEK_DAYS.indexOf(day) + 1;

export const RESERVATION_STATUS: Record<ApiReservationStatus, ReservationStatus> = {
    CONFIRMED: 'confirmada',
    ATTENDED: 'asistio',
    NO_SHOW: 'falto',
    CANCELLED: 'cancelada',
};

export function toGymClass(api: ApiClassSeries): GymClass {
    return {
        id: api.id,
        name: api.name,
        description: api.description,
        trainerId: api.trainerId,
        trainerName: api.trainerName,
        days: api.weekdays.map(isoToWeekDay),
        time: api.localStartTime,
        durationMin: api.durationMinutes,
        capacity: api.capacity,
        allowWaitlist: api.allowWaitlist,
        status: api.status === 'INACTIVE' ? 'inactive' : 'active',
        version: api.version,
    };
}

export function toSession(api: ApiSession): SessionOccupancy {
    return {
        id: api.id,
        classId: api.classId,
        className: api.className,
        trainerId: api.trainerId,
        trainerName: api.trainerName,
        date: api.localDate,
        startTime: api.startTime,
        endTime: api.endTime,
        capacity: api.capacity,
        status: api.status === 'CANCELLED' ? 'cancelada' : 'programada',
        version: api.version,
        booked: api.booked,
        availableSpots: api.availableSpots,
    };
}

export function toReservation(entry: ApiRosterEntry): Reservation {
    return {
        id: entry.reservation.id,
        sessionId: entry.reservation.session.id,
        memberId: entry.member.id,
        memberName: entry.member.name,
        status: RESERVATION_STATUS[entry.reservation.status],
        createdAt: entry.reservation.createdAt,
    };
}

export function classWriteBody(dto: ClassFormData) {
    return {
        name: dto.name,
        description: dto.description,
        trainerId: dto.trainerId,
        weekdays: dto.days.map(weekDayToIso),
        localStartTime: dto.time,
        durationMinutes: dto.durationMin,
        capacity: dto.capacity,
        allowWaitlist: dto.allowWaitlist,
        // El form no expone fecha de inicio: la serie arranca hoy (local).
        startsOn: toIsoDate(new Date()),
    };
}

export const ifMatch = (version: number): HeadersInit => ({ 'If-Match': `"${version}"` });
