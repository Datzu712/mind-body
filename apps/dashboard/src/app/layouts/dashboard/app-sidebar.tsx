import { Link, useLocation } from '@tanstack/react-router';
import { LogOut, ChevronsUpDown, ExternalLink, Settings } from 'lucide-react';

import { getAccountUrl } from '@/features/auth/api/auth';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { isManagementRole } from '@/features/auth/lib/roles';
import { NAV_GROUPS, NAV_ITEMS, type NavItem } from '@/shared/lib/navigation';
import { getInitials } from '@/shared/lib/utils';
import { Avatar, AvatarFallback } from '@/shared/ui/avatar';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarSeparator,
} from '@/shared/ui/sidebar';

function isNavActive(item: NavItem, pathname: string): boolean {
    return item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(item.href + '/');
}

function getRoleLabel(roles: string[]): string {
    if (roles.includes('STAFF')) return 'Staff';
    if (roles.includes('TRAINER')) return 'Entrenador';
    return 'Usuario';
}

export function AppSidebar() {
    const pathname = useLocation().pathname;
    const { user, logout } = useAuth();
    const canManage = isManagementRole(user?.roles);

    return (
        <Sidebar collapsible="icon" className="border-r border-sidebar-border">
            <SidebarHeader className="h-16 justify-center border-b border-sidebar-border px-4 py-0">
                <Link to="/dashboard" className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center">
                        <img src="/icon-no-bg.png" alt="Mind & Body" className="h-12 w-12 object-contain" />
                    </div>
                    <div className="flex flex-col group-data-[collapsible=icon]:hidden">
                        <span className="text-lg font-bold text-foreground">Mind & Body</span>
                        <span className="text-xs text-muted-foreground">Admin Panel</span>
                    </div>
                </Link>
            </SidebarHeader>

            <SidebarContent>
                {NAV_GROUPS.map((group) => (
                    <SidebarGroup key={group}>
                        <SidebarGroupLabel className="text-muted-foreground/70 uppercase text-xs tracking-wider">
                            {group}
                        </SidebarGroupLabel>
                        <SidebarGroupContent>
                            <SidebarMenu>
                                {NAV_ITEMS.filter(
                                    (item) => item.group === group && (!item.management || canManage),
                                ).map((item) => (
                                    <SidebarMenuItem key={item.href}>
                                        <SidebarMenuButton
                                            asChild
                                            isActive={isNavActive(item, pathname)}
                                            tooltip={item.title}
                                        >
                                            <Link to={item.href}>
                                                <item.icon className="h-4 w-4" />
                                                <span>{item.title}</span>
                                            </Link>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                ))}
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </SidebarGroup>
                ))}
            </SidebarContent>

            <SidebarFooter className="p-2">
                <SidebarSeparator className="mb-2" />
                <SidebarMenu>
                    <SidebarMenuItem>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <SidebarMenuButton size="lg" className="w-full" tooltip={user?.fullName ?? 'Perfil'}>
                                    <Avatar className="h-8 w-8 shrink-0">
                                        <AvatarFallback className="bg-primary/20 text-primary text-xs">
                                            {user ? getInitials(user.fullName) : '??'}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="flex min-w-0 flex-1 flex-col items-start group-data-[collapsible=icon]:hidden">
                                        <span className="w-full truncate text-sm font-medium">
                                            {user?.fullName ?? 'Cargando...'}
                                        </span>
                                        <span className="w-full truncate text-xs text-muted-foreground">
                                            {user ? getRoleLabel(user.roles) : ''}
                                        </span>
                                    </div>
                                    <ChevronsUpDown className="ml-auto h-4 w-4 shrink-0 opacity-60 group-data-[collapsible=icon]:hidden" />
                                </SidebarMenuButton>
                            </DropdownMenuTrigger>

                            {/* `side="top"`: the trigger sits at the very bottom of the viewport. */}
                            <DropdownMenuContent
                                side="top"
                                align="start"
                                sideOffset={8}
                                className="w-(--radix-dropdown-menu-trigger-width) min-w-56"
                            >
                                <DropdownMenuLabel className="flex flex-col gap-0.5">
                                    <span className="truncate text-sm font-medium">
                                        {user?.fullName ?? 'Cargando...'}
                                    </span>
                                    {user?.email ? (
                                        <span className="truncate text-xs font-normal text-muted-foreground">
                                            {user.email}
                                        </span>
                                    ) : null}
                                </DropdownMenuLabel>
                                <DropdownMenuSeparator />

                                {/* Keycloak owns password, 2FA and sessions — the dashboard has no
                                    settings screen of its own, so this leaves the app entirely. */}
                                <DropdownMenuItem asChild>
                                    <a
                                        href={getAccountUrl()}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="cursor-pointer"
                                    >
                                        <Settings className="h-4 w-4" />
                                        <span>Configuraciones</span>
                                        <ExternalLink className="ml-auto h-3.5 w-3.5 opacity-60" />
                                    </a>
                                </DropdownMenuItem>

                                <DropdownMenuItem
                                    variant="destructive"
                                    className="cursor-pointer"
                                    onSelect={() => void logout()}
                                >
                                    <LogOut className="h-4 w-4" />
                                    <span>Cerrar sesión</span>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarFooter>
        </Sidebar>
    );
}
