export const statsKeys = {
    all: ['stats'] as const,
    overview: ['stats', 'overview'] as const,
    reservationsTrend: (weeks: number) => ['stats', 'reservations-trend', weeks] as const,
    popularClasses: (limit: number, days: number) => ['stats', 'popular-classes', limit, days] as const,
    recentReservations: (limit: number) => ['stats', 'recent-reservations', limit] as const,
};
