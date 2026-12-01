import type { DniType } from '@/features/users/types';

export const DNI_TYPE_LABELS: Record<DniType, string> = {
    CEDULA_NACIONAL: 'Cédula Nacional',
    DIMEX: 'DIMEX',
    PASAPORTE: 'Pasaporte',
};

/**
 * Costa Rica national ID (cédula física): 9 digits with a non-zero leading
 * province/category digit (1-7 province, 8 naturalized, 9 special).
 */
export const CEDULA_REGEX = /^[1-9]\d{8}$/;

/** Format raw cédula digits into the canonical `0-0000-0000` display form. */
export function formatCedula(raw: string): string {
    const digits = raw.replace(/\D/g, '').slice(0, 9);
    return [digits.slice(0, 1), digits.slice(1, 5), digits.slice(5, 9)].filter(Boolean).join('-');
}
