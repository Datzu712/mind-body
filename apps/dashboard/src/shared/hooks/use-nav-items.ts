import { createContext, useContext } from 'react';

import { NAV_ITEMS, type NavItem } from '@/shared/lib/navigation';

/**
 * The sections the signed-in user may open. The dashboard layout provides the
 * list already filtered by role, so menus never offer a screen that answers 403.
 */
export const NavItemsContext = createContext<NavItem[]>(NAV_ITEMS);

export function useNavItems(): NavItem[] {
    return useContext(NavItemsContext);
}
