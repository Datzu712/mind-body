import { useQuery } from '@tanstack/react-query';

import { lookupTse } from '@/features/users/api/tse';
import { tseKeys } from '@/features/users/hooks/query-keys';

export function useTseLookup(cedula: string) {
    return useQuery({
        queryKey: tseKeys.lookup(cedula),
        queryFn: async () => lookupTse(cedula),
        enabled: false, // manual trigger only
        retry: false,
    });
}
