type QueryValue = string | number | boolean | null | undefined;

/** `?a=1&b=2` from the defined, non-empty params (in insertion order), or `''` when there are none. */
export function toQueryString(params: Record<string, QueryValue>): string {
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
        if (value !== undefined && value !== null && value !== '') search.set(key, String(value));
    }
    const qs = search.toString();
    return qs ? `?${qs}` : '';
}
