import type { UseFetchOptions } from 'nuxt/app'

export const useApi = () => {
  const config = useRuntimeConfig()
  const baseURL = config.public.apiBaseUrl

  const apiFetch = <T>(url: string, options?: UseFetchOptions<T>) => {
    return useFetch<T>(url, {
      baseURL,
      ...options,
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        ...options?.headers
      }
    })
  }

  return {
    apiFetch
  }
}
