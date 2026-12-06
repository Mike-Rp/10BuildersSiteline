import { resolveApiBase } from "./base.ts"
import { currentLoginPortal, type LoginPortal } from "../login-portal.ts"
import { RequestTimeoutError, withRequestDeadline } from "./request-deadline.ts"
import { beginFileUpload, dismissActionResult, isInteractiveWrite, showActionResult } from "../action-feedback.ts"

// The backend is required. Missing configuration never enables demo data.
let base = resolveApiBase(import.meta.env?.VITE_API_URL, Boolean(import.meta.env?.PROD))

export const apiEnabled = true
// Allows integration tests to point at their temporary backend.
export const setApiBase = (url: string) => {
  base = url.replace(/\/+$/, "")
}

const TOKEN_KEY = "siteline-api-token"
export const LICENSE_RENEWAL_ONLY_EVENT = "siteline-license-renewal-only"
export const SESSION_REPLACED_EVENT = "siteline-session-replaced"
let memoryToken = ""
let passwordChangeRequired = false
export function setPasswordChangeRequired(required: boolean) { passwordChangeRequired = required }

export function getToken(): string {
  try {
    return sessionStorage.getItem(TOKEN_KEY) || memoryToken
  } catch {
    return memoryToken
  }
}
export function setToken(token: string) {
  if (!token || token !== getToken()) dismissActionResult()
  if (!token) passwordChangeRequired = false
  memoryToken = token
  try {
    if (token) sessionStorage.setItem(TOKEN_KEY, token)
    else sessionStorage.removeItem(TOKEN_KEY)
  } catch {
    /* The token stays in memory for this tab. */
  }
}

export class ApiError extends Error {
  status: number
  code?: string
  constructor(message: string, status: number, code?: string) {
    super(message)
    this.status = status
    this.code = code
  }
}

type Envelope<T> = {
  code?: number
  message?: string
  count?: number
  data: T
}

function requestErrorMessage(status: number, body?: { error?: { message?: string; code?: string } | string; message?: string; code?: string | number }): string {
  const code = typeof body?.error === "object" ? body.error.code : body?.code;
  const message = typeof body?.error === "object" ? body.error.message : typeof body?.error === "string" ? body.error : body?.message;
  if (status === 413 || code === "FUNCTION_PAYLOAD_TOO_LARGE" || message?.includes("FUNCTION_PAYLOAD_TOO_LARGE"))
    return "File too large. Choose a smaller file and try again.";
  return message || `Request failed (${status}).`;
}

async function request<T>(
  path: string,
  init: RequestInit,
  consume: (response: Response) => Promise<T>,
): Promise<T> {
  if (!base) throw new ApiError("The API address is not configured.", 0)
  const headers = new Headers(init.headers)
  const token = getToken()
  if (!token && path.startsWith("/projects/recommendations")) throw new ApiError("Sign in to view personnel recommendations.", 401)
  if (passwordChangeRequired && !["/auth/me", "/auth/reset-password", "/auth"].includes(path)) throw new ApiError("Replace your temporary password before continuing.", 403)
  if ((init.method || "GET").toUpperCase() === "DELETE" && /^\/projects\/[^/?]+$/.test(path)) throw new ApiError("Project deletion is unavailable. Preserve the project record and use the archive workflow.", 403)
  if (token) headers.set("Authorization", `Bearer ${token}`)
  if (
    init.body &&
    !(init.body instanceof FormData) &&
    !headers.has("Content-Type")
  )
    headers.set("Content-Type", "application/json")
  const interactive = isInteractiveWrite(path, init.method)
  const finishUpload = init.body instanceof FormData ? beginFileUpload() : undefined
  try {
    return await withRequestDeadline(async signal => {
      const response = await fetch(base + path, { ...init, headers, signal, cache: "no-store" })
      signal.throwIfAborted()
      if (response.status === 401 && token && getToken() === token) {
        const error = await response.clone().json().catch(() => undefined)
        signal.throwIfAborted()
        setToken("")
        if (typeof window !== "undefined") {
          window.dispatchEvent(new window.CustomEvent(SESSION_REPLACED_EVENT, { detail: error?.error?.message || "Your session expired. Sign in again." }))
        }
      }
      if (response.status === 403 && token && getToken() === token) {
        const failure = await response.clone().json().catch(() => undefined)
        if (failure?.error?.code === "LICENSE_RENEWAL_ONLY" && typeof window !== "undefined") {
          window.dispatchEvent(new window.CustomEvent(LICENSE_RENEWAL_ONLY_EVENT))
        }
        if (failure?.error?.code === "LICENSE_ACCESS_DISABLED") {
          setToken("")
          if (typeof window !== "undefined") window.dispatchEvent(new window.CustomEvent(SESSION_REPLACED_EVENT, { detail: failure.error.message }))
        }
      }
      if (path.startsWith('/auth/') && (!response.ok || !response.headers.get('content-type')?.includes('application/json'))) {
        // Only method, endpoint path and status: never log credentials or response bodies.
        if (import.meta.env?.DEV) console.warn('[auth request]', { method: init.method || 'GET', path, status: response.status })
        if (response.status === 404 || response.status >= 500 || (response.ok && !response.headers.get('content-type')?.includes('application/json')))
          throw new ApiError(path.endsWith('/login') ? "We couldn't sign you in right now. Please try again later." : "We couldn't complete this account request right now. Please try again later.", response.status, 'AUTH_SERVICE_UNAVAILABLE')
      }
      const result = await consume(response)
      if (interactive && response.ok && token === getToken()) showActionResult(init.body instanceof FormData ? "Your file was received by the server." : "Your request was completed successfully.")
      return result
    }, { signal: init.signal, timeoutMs: init.body instanceof FormData || /^\/projects\/inquiries\/[^/]+\/planning$/.test(path) ? 120_000 : 30_000 })
  } catch (error) {
    if (interactive && !init.signal?.aborted && token === getToken()) showActionResult(error instanceof Error ? error.message : "The request could not be completed. Please try again.", true)
    if (error instanceof ApiError) throw error
    if (error instanceof RequestTimeoutError) throw new ApiError(error.message, 0, "REQUEST_TIMEOUT")
    if (init.signal?.aborted) throw error
    throw new ApiError(
      "Unable to connect. Please try again in a moment.",
      0,
    )
  } finally {
    finishUpload?.()
  }
}

export async function api<T = unknown>(
  path: string,
  init: RequestInit & { json?: unknown } = {},
): Promise<T> {
  const { json, ...rest } = init
  return request(path, {
    ...rest,
    body: json === undefined ? rest.body : JSON.stringify(json),
  }, async response => {
    let body: Envelope<T> & { error?: { message?: string; code?: string } } | undefined
    try {
      body = await response.json()
    } catch {
      body = undefined
    }
    if (!response.ok)
      throw new ApiError(
        requestErrorMessage(response.status, body),
        response.status,
        body?.error?.code,
      )
    return (body?.data ?? body as unknown) as T
  })
}

// One page of a server-paginated list. Returns the whole envelope, because the
// total and page count live next to `data`. Pass a signal to cancel stale requests.
export async function apiEnvelope(
  path: string,
  init: RequestInit = {},
): Promise<unknown> {
  return request(path, init, async response => {
    let body: { error?: { message?: string; code?: string }; message?: string } | undefined
    try {
      body = await response.json()
    } catch {
      body = undefined
    }
    if (!response.ok)
      throw new ApiError(
        requestErrorMessage(response.status, body),
        response.status,
        body?.error?.code,
      )
    return body
  })
}

// Lists: asks for large pages and follows page numbers until the data repeats.
export async function apiList<T = Record<string, any>>(
  path: string,
): Promise<T[]> {
  const sep = path.includes("?") ? "&" : "?"
  const size = 100
  const out: T[] = []
  let firstOfPrevious: unknown
  for (let page = 1; page <= 20; page++) {
    const rows = await api<T[]>(`${path}${sep}page=${page}&pageSize=${size}&limit=${size}&offset=${(page-1)*size}`)
    if (!Array.isArray(rows) || !rows.length) break
    const first = JSON.stringify(rows[0])
    if (first === firstOfPrevious) break
    firstOfPrevious = first
    out.push(...rows)
    if (rows.length < size) break
  }
  return out
}

export async function login(email: string, password: string, replaceSession = false, portal: LoginPortal = currentLoginPortal()) {
  const data = await api<{
    token: string
    user: {
      id: string
      full_name: string
      email: string
      role: "admin" | "opm" | "spm" | "client"
      status: string
      temp_password_issued: boolean
    }
  }>(portal === "client" ? "/auth/login" : `/auth/${portal}/login`, { method: "POST", json: { email: email.trim(), password, ...(replaceSession ? { replace_session: true } : {}) } })
  setToken(data.token)
  return data.user
}

export async function logout() {
  const token = getToken()
  setToken("")
  if (!token) return true
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 5000)
  try {
    await api("/auth", { method: "DELETE", headers: { Authorization: `Bearer ${token}` }, signal: controller.signal })
    return true
  } catch (error) {
    // A rejected/expired token already has no server access. Other failures
    // still clear this device, but the caller must disclose unconfirmed revocation.
    return error instanceof ApiError && error.status === 401
  } finally {
    clearTimeout(timeout)
  }
}

// Decodes the user id and role from the stored token (no verification: the
// server checks every request).
export function tokenUser(): {
  id: string
  role: string
} | undefined {
  const token = getToken()
  if (!token) return undefined
  try {
    const payload = JSON.parse(
      atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")),
    )
    const id = payload.sub || payload.details?.id
    const role = payload.details?.role
    if (payload.exp && payload.exp * 1000 < Date.now()) return undefined
    return id ? { id, role } : undefined
  } catch {
    return undefined
  }
}

// Authenticated download of any API path (for example a license renewal document).
export async function downloadBlob(path: string): Promise<Blob | undefined> {
  return request(path, {}, response => response.ok ? response.blob() : Promise.resolve(undefined))
}

// Authenticated file download (documents, photos).
const fileUrls = new Map<string, string>()
export const registerFileUrl = (
  docId: string,
  url: string | null | undefined,
) => {
  if (url) fileUrls.set(docId, url)
}
export async function downloadApiFile(
  docId: string,
): Promise<Blob | undefined> {
  const url = fileUrls.get(docId)
  if (!url) return undefined
  const path = url.replace(/^https?:\/\/[^/]+/, "").replace(/^\/api\/v1/, "")
  return downloadBlob(path)
}
