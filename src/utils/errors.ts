import axios from 'axios';

interface ApiErrorResponse {
  message?: string;
  error?: string;
  code?: string;
}

/**
 * Extracts a user-facing error message from an unknown thrown value.
 * Preserves Axios payload `message` / `error` precedence before falling back
 * to `fallback` (or `Error.message` when `includeErrorMessage` is true).
 */
export function getErrorMessage(
  err: unknown,
  fallback: string,
  includeErrorMessage = false,
): string {
  if (axios.isAxiosError<ApiErrorResponse>(err)) {
    const payload = err.response?.data;
    if (payload?.message) return payload.message;
    if (payload?.error) return payload.error;
  }

  if (includeErrorMessage && err instanceof Error && err.message) {
    return err.message;
  }

  return fallback;
}

/**
 * Extracts a structured application error code (e.g. `'SEAT_LIMIT_REACHED'`)
 * from an Axios error response payload.
 */
export function getErrorCode(err: unknown): string | null {
  if (axios.isAxiosError<ApiErrorResponse>(err)) {
    return err.response?.data?.code || null;
  }

  return null;
}
