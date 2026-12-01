export const reservationKeys = {
    classes: ['gym-classes'] as const,
    trainers: ['trainers'] as const,
    sessions: (from: string, to: string, mine: boolean) => ['sessions', 'range', from, to, mine] as const,
    session: (id: string) => ['sessions', 'detail', id] as const,
    sessionReservations: (id: string) => ['sessions', 'detail', id, 'reservations'] as const,
    rescheduleOptions: (id: string) => ['reservations', id, 'reschedule-options'] as const,
};
