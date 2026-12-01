import { useNavigate } from '@tanstack/react-router';

import { useNavItems } from '@/shared/hooks/use-nav-items';
import { NAV_GROUPS } from '@/shared/lib/navigation';
import {
    Command,
    CommandDialog,
    CommandInput,
    CommandList,
    CommandEmpty,
    CommandGroup,
    CommandItem,
} from '@/shared/ui/command';

interface CommandPaletteProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
    const navItems = useNavItems();
    const navigate = useNavigate();

    const go = (href: string) => {
        onOpenChange(false);
        void navigate({ to: href });
    };

    return (
        <CommandDialog
            open={open}
            onOpenChange={onOpenChange}
            title="Buscar"
            description="Navegá por el panel y ejecutá acciones"
        >
            <Command>
                <CommandInput placeholder="Buscar páginas y acciones..." />
                <CommandList>
                    <CommandEmpty>Sin resultados.</CommandEmpty>
                    {NAV_GROUPS.map((group) => (
                        <CommandGroup key={group} heading={group}>
                            {navItems
                                .filter((item) => item.group === group)
                                .map((item) => (
                                    <CommandItem key={item.href} value={item.title} onSelect={() => go(item.href)}>
                                        <item.icon />
                                        <span>{item.title}</span>
                                    </CommandItem>
                                ))}
                        </CommandGroup>
                    ))}
                </CommandList>
            </Command>
        </CommandDialog>
    );
}
