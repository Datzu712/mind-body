import { QueryClientProvider } from '@tanstack/react-query';
import { useEffect, useState, type ReactNode } from 'react';
import { Toaster } from 'sileo';

import { queryClient, setSessionExpiredHandler } from '@/app/query-client';
import { SessionExpiredDialog } from '@/features/auth/components/session-expired-dialog';
import { TooltipProvider } from '@/shared/ui/tooltip';

export function Providers({ children }: { children: ReactNode }) {
    const [sessionExpired, setSessionExpired] = useState(false);

    // Register the callback so the QueryClient can open the dialog on a 401.
    useEffect(() => {
        setSessionExpiredHandler(() => setSessionExpired(true));
        return () => setSessionExpiredHandler(null);
    }, []);

    return (
        <QueryClientProvider client={queryClient}>
            <TooltipProvider>
                {children}
                <SessionExpiredDialog open={sessionExpired} />
                {/* Toast surface color is themed via the --popover token in globals.css */}
                <Toaster position="top-right" />
            </TooltipProvider>
        </QueryClientProvider>
    );
}
