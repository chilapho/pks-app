export const API_BASE =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

/**
 * Generic JSON fetcher for use with SWR.
 * Attaches the session JWT bearer token when present and throws on non-OK
 * responses so SWR surfaces errors correctly.
 */
export async function fetcher<T>(url: string): Promise<T> {
  const token = sessionStorage.getItem('access_token');
  const headers: HeadersInit = token
    ? { Authorization: `Bearer ${token}` }
    : {};

  const res = await fetch(url, { headers });
  if (!res.ok) {
    const error: Error & { status?: number } = new Error(
      `API error ${res.status}: ${res.statusText}`
    );
    error.status = res.status;
    throw error;
  }
  return res.json() as Promise<T>;
}
