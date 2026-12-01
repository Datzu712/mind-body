/** The message to show for a caught error: its own message, or `fallback` (default: the value as text). */
export function getErrorMessage(error: unknown, fallback = String(error)): string {
    return error instanceof Error ? error.message : fallback;
}
