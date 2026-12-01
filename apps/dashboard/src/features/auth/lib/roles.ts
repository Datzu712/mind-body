// ADMIN y STAFF son los roles de gestión del gimnasio; el TRAINER solo
// consulta. Fuente única de la verdad en el dashboard para que no se
// desincronice de `MANAGEMENT_ROLES` en la API (@Roles en los controllers).
export function isManagementRole(roles: string[] | undefined): boolean {
    return roles?.some((r) => r === 'ADMIN' || r === 'STAFF') ?? false;
}

/** Label for the user's highest role, as shown in the sidebar. */
export function getRoleLabel(roles: string[]): string {
    if (roles.includes('ADMIN')) return 'Admin';
    if (roles.includes('STAFF')) return 'Staff';
    if (roles.includes('TRAINER')) return 'Entrenador';
    return 'Usuario';
}
