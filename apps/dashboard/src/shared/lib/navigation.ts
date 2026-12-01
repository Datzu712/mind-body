import {
    BicepsFlexed,
    CalendarDays,
    ClipboardList,
    Dumbbell,
    LayoutDashboard,
    Users,
    type LucideIcon,
} from 'lucide-react';

export type NavGroup = 'Principal' | 'Entrenamiento';

export interface NavItem {
    group: NavGroup;
    title: string;
    href: string;
    icon: LucideIcon;
    /** Active only on the exact path, not on its children. */
    exact?: boolean;
    /** Every action on the screen is ADMIN/STAFF in the API: a TRAINER would only get 403s. */
    management?: boolean;
}

export const NAV_GROUPS: NavGroup[] = ['Principal', 'Entrenamiento'];

/** The dashboard's sections, shared by the sidebar and the command palette. */
export const NAV_ITEMS: NavItem[] = [
    { group: 'Principal', title: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, exact: true },
    { group: 'Principal', title: 'Usuarios', href: '/dashboard/users', icon: Users },
    { group: 'Principal', title: 'Clases', href: '/dashboard/classes', icon: Dumbbell, management: true },
    { group: 'Principal', title: 'Reservas', href: '/dashboard/reservations', icon: CalendarDays },
    { group: 'Entrenamiento', title: 'Ejercicios', href: '/dashboard/exercises', icon: BicepsFlexed },
    { group: 'Entrenamiento', title: 'Rutinas', href: '/dashboard/routines', icon: ClipboardList },
];
