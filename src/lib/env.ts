const DEFAULT_API_BASE_URL = 'http://localhost:55160'

function trimTrailingSlash(url: string): string {
  return url.replace(/\/+$/, '')
}

export const env = {
  apiBaseUrl: trimTrailingSlash(
    import.meta.env.VITE_API_BASE_URL?.trim() || DEFAULT_API_BASE_URL,
  ),
  signalRHubUrl: trimTrailingSlash(
    import.meta.env.VITE_SIGNALR_HUB_URL?.trim() ||
      `${trimTrailingSlash(import.meta.env.VITE_API_BASE_URL?.trim() || DEFAULT_API_BASE_URL)}/hubs/scanner`,
  ),
} as const
