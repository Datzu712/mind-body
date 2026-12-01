import { Outlet, useRouterState } from '@tanstack/react-router';
import { useMemo } from 'react';

import { AppSidebar } from '@/app/layouts/dashboard/app-sidebar';
import { useCanManage } from '@/features/auth/hooks/use-can-manage';
import { NavItemsContext } from '@/shared/hooks/use-nav-items';
import { NAV_ITEMS } from '@/shared/lib/navigation';
import { SidebarInset, SidebarProvider } from '@/shared/ui/sidebar';

export function DashboardLayout() {
    // Re-key the content wrapper on each route change so the incoming page fades in.
    // The sidebar lives outside the wrapper, so it stays put across navigations.
    const pathname = useRouterState({ select: (s) => s.location.pathname });
    const canManage = useCanManage();
    const navItems = useMemo(() => NAV_ITEMS.filter((item) => !item.management || canManage), [canManage]);

    return (
        <NavItemsContext value={navItems}>
            <SidebarProvider>
                <AppSidebar />
                <SidebarInset className="flex flex-col min-h-screen">
                    <div
                        key={pathname}
                        className="flex min-h-0 flex-1 flex-col duration-300 ease-out animate-in fade-in-0"
                    >
                        <Outlet />
                    </div>
                </SidebarInset>
            </SidebarProvider>
        </NavItemsContext>
    );
}
