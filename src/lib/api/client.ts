import { copy } from '@/copy/id'
import { supabase } from '@/lib/supabase'

export type ApiErrorBody = {
  error?: {
    code?: string
    message?: string
    details?: unknown
  }
}

export class ApiError extends Error {
  code: string
  status: number
  details: unknown

  constructor(code: string, status: number, message: string, details?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.status = status
    this.details = details
  }
}

export function messageForError(error: unknown): string {
  if (error instanceof ApiError) {
    return copy.errors[error.code] ?? copy.errors.generic ?? 'Terjadi kendala.'
  }
  if (error instanceof Error && error.message === 'NETWORK_ERROR') {
    return copy.errors.network ?? 'Koneksi bermasalah.'
  }
  return copy.errors.generic ?? 'Terjadi kendala.'
}

const baseUrl = () => (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') ?? ''

async function getToken() {
  const { data } = await supabase.auth.getSession()
  return data.session?.access_token ?? null
}

async function parseError(response: Response): Promise<ApiError> {
  let body: ApiErrorBody | null = null
  try {
    body = (await response.json()) as ApiErrorBody
  } catch {
    body = null
  }
  const code = body?.error?.code ?? (response.status === 401 ? 'unauthorized' : 'internal_error')
  const message = body?.error?.message ?? copy.errors[code] ?? copy.errors.generic ?? 'Terjadi kendala.'
  return new ApiError(code, response.status, message, body?.error?.details)
}

type RequestOptions = {
  method?: string
  body?: unknown
  auth?: boolean
  signal?: AbortSignal
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const auth = options.auth !== false
  const headers = new Headers()
  if (options.body !== undefined) {
    headers.set('Content-Type', 'application/json')
  }
  if (auth) {
    const token = await getToken()
    if (token) headers.set('Authorization', `Bearer ${token}`)
  }

  let response: Response
  try {
    const init: RequestInit = { method: options.method ?? 'GET', headers }
    if (options.body !== undefined) init.body = JSON.stringify(options.body)
    if (options.signal) init.signal = options.signal
    response = await fetch(`${baseUrl()}${path}`, init)
  } catch {
    throw new Error('NETWORK_ERROR')
  }

  if (response.status === 401 && auth) {
    void supabase.auth.signOut()
  }

  if (!response.ok) {
    throw await parseError(response)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return (await response.json()) as T
}

export const api = {
  get: <T>(path: string) => apiRequest<T>(path),
  post: <T>(path: string, body?: unknown) => apiRequest<T>(path, { method: 'POST', body }),
  patch: <T>(path: string, body?: unknown) => apiRequest<T>(path, { method: 'PATCH', body }),
  put: <T>(path: string, body?: unknown) => apiRequest<T>(path, { method: 'PUT', body }),
  delete: <T>(path: string) => apiRequest<T>(path, { method: 'DELETE' }),
}
