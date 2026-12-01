import type { AuthUser } from '@/features/auth/types';
import { API_BASE, apiFetch } from '@/shared/api/http-client';

export async function getMe(): Promise<AuthUser> {
    return apiFetch<AuthUser>('/api/v1/auth/me');
}

/** Ends the API session; resolves with the Keycloak logout URL to navigate to. */
export async function logout(): Promise<{ logoutUrl: string }> {
    return apiFetch<{ logoutUrl: string }>('/api/v1/auth/logout', { method: 'POST' });
}

export function getLoginUrl(redirect = '/dashboard'): string {
    return `${API_BASE}/api/v1/auth/login?redirect=${encodeURIComponent(redirect)}`;
}

/** Keycloak's account console. The API redirects, so the realm URL stays server-side. */
export function getAccountUrl(): string {
    return `${API_BASE}/api/v1/auth/account`;
}
