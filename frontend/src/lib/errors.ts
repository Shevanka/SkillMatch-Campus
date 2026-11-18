import { ApiError } from '../api/client'

/** Ambil pesan error pertama per field dari ApiError (422). */
export function fieldErrors(error: unknown): Record<string, string> {
  if (!(error instanceof ApiError)) return {}
  return Object.fromEntries(Object.entries(error.errors).map(([k, v]) => [k, v[0]]))
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Terjadi kesalahan.'
}
