export const API_BASE = 'http://localhost:3000';

/**
 * Generic JSON fetcher for use with SWR.
 * Throws on non-OK responses so SWR surfaces errors correctly.
 */
export async function fetcher<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) {
    const error: Error & { status?: number } = new Error(
      `API error ${res.status}: ${res.statusText}`
    );
    error.status = res.status;
    throw error;
  }
  return res.json() as Promise<T>;
}
