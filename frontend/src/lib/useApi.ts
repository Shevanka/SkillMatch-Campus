import { useCallback, useEffect, useState } from 'react'
import { api } from '../api/client'

interface State<T> {
  key: string | null
  data?: T
  error?: unknown
}

/**
 * GET data dari API dengan state loading/error/reload.
 * `path` null berarti jangan fetch. Saat path berubah, data lama tidak ditampilkan.
 */
export function useApi<T>(path: string | null, query?: Record<string, string | number | undefined>) {
  const key = path === null ? null : `${path}?${JSON.stringify(query ?? {})}`
  const [state, setState] = useState<State<T>>({ key: null })
  const [nonce, setNonce] = useState(0)

  useEffect(() => {
    if (path === null || key === null) return
    let cancelled = false
    api<T>(path, { query: query ?? {} }).then(
      (data) => !cancelled && setState({ key, data }),
      (error) => !cancelled && setState({ key, error }),
    )
    return () => {
      cancelled = true
    }
    // key sudah mewakili path + query
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, nonce])

  const reload = useCallback(() => setNonce((n) => n + 1), [])
  const setData = useCallback((data: T) => setState((s) => ({ ...s, data, error: undefined })), [])

  const current = state.key === key
  return {
    data: current ? state.data : undefined,
    error: current ? state.error : undefined,
    loading: key !== null && (!current || (state.data === undefined && state.error === undefined)),
    reload,
    setData,
  }
}
