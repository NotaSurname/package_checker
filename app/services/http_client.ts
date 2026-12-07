const TIMEOUT_MS = 8000
const RETRIES = 2

export class HttpError extends Error {
  constructor(
    public status: number,
    url: string
  ) {
    super(`HTTP ${status} on ${url}`)
  }
}

const isRetryable = (error: unknown) =>
  !(error instanceof HttpError) || error.status === 429 || error.status >= 500

export async function mapWithConcurrency<T, R>(
  items: T[],
  limit: number,
  fn: (item: T) => Promise<R>
): Promise<R[]> {
  const results: R[] = new Array(items.length)
  let next = 0
  const worker = async () => {
    while (next < items.length) {
      const index = next++
      results[index] = await fn(items[index])
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker))
  return results
}

export async function fetchJson<T>(url: string, init: RequestInit = {}): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try {
      const response = await fetch(url, {
        ...init,
        headers: { accept: 'application/json', ...init.headers },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      })
      if (!response.ok) throw new HttpError(response.status, url)
      return (await response.json()) as T
    } catch (error) {
      if (attempt >= RETRIES || !isRetryable(error)) throw error
      await new Promise((resolve) => setTimeout(resolve, 500 * 2 ** attempt))
    }
  }
}
