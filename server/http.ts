import type { IncomingMessage, ServerResponse } from 'node:http'
import { createHash } from 'node:crypto'
import { promisify } from 'node:util'
import { gunzip, gzip } from 'node:zlib'

const gunzipAsync = promisify(gunzip)
const gzipAsync = promisify(gzip)

export interface BodyOptions {
  /** Accept a gzip body, up to this many bytes once decompressed. Without it a compressed body is refused. */
  maxDecompressed?: number
  /** What a body over the limit is told. */
  tooLarge?: string
}

export interface Request {
  method: string
  url: URL
  headers: IncomingMessage['headers']
  cookies: Record<string, string>
  ip: string
  json<T = unknown>(options?: BodyOptions): Promise<T>
  /** The body exactly as sent (webhook signatures are computed over these bytes). */
  text(): Promise<string>
}

export interface Response {
  status: number
  headers: Record<string, string | string[]>
  /** Buffer for static files: images and fonts must go out byte-for-byte, not through a UTF-8 round trip. */
  body: string | Buffer | null
}

/**
 * The Content Security Policy the pages are meant to live under. The marketing
 * pages and index.html still use inline scripts, so script-src keeps
 * 'unsafe-inline'; the rest pins every source to what the pages actually load
 * (the landing site's cdnjs/jsDelivr libraries, Stripe). The app and the
 * marketing pages serve their own fonts (Run 3); fonts.googleapis.com and
 * fonts.gstatic.com stay only for the standalone /film, /launch and /together
 * presentation pages, and can go once those are dropped or self-hosted.
 * Enforced since 2026-11-27, after every page of a production build was loaded
 * with no violation (the browser build runs Zod without its eval probe,
 * src/zodConfig.ts). No 'unsafe-eval': a page that needs it is a bug to fix.
 */
export const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com https://cdn.jsdelivr.net https://js.stripe.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdn.jsdelivr.net",
  "font-src 'self' data: https://fonts.gstatic.com",
  "img-src 'self' data: blob: https:",
  "media-src 'self' blob:",
  "connect-src 'self' https://api.stripe.com https://m.stripe.network",
  'frame-src https://js.stripe.com https://hooks.stripe.com',
  "worker-src 'self' blob:",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
].join('; ')

/** Sent on every response. */
const HARDENING_HEADERS: Record<string, string> = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Content-Security-Policy': CONTENT_SECURITY_POLICY,
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(self "https://js.stripe.com")',
}

export const json = (status: number, data: unknown, headers: Record<string, string | string[]> = {}): Response => ({
  status,
  headers: { 'Content-Type': 'application/json; charset=utf-8', ...headers },
  body: JSON.stringify(data),
})
export const redirect = (location: string, headers: Record<string, string | string[]> = {}): Response => ({
  status: 302,
  headers: { Location: location, ...headers },
  body: null,
})
export const empty = (status: number, headers: Record<string, string | string[]> = {}): Response => ({ status, headers, body: null })

export class HttpError extends Error {
  readonly status: number
  readonly code?: string
  readonly fields?: Record<string, string>
  constructor(status: number, message: string, code?: string, fields?: Record<string, string>) {
    super(message)
    this.status = status
    this.code = code
    this.fields = fields
  }
}

export function parseCookies(header: string | undefined): Record<string, string> {
  const out: Record<string, string> = {}
  if (!header) return out
  for (const part of header.split(';')) {
    const i = part.indexOf('=')
    if (i === -1) continue
    try {
      out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim())
    } catch {
      // Someone else's malformed cookie on this domain must not break every request.
    }
  }
  return out
}

export function serializeCookie(name: string, value: string, options: { maxAge?: number; secure: boolean; httpOnly?: boolean; path?: string; sameSite?: 'Lax' | 'Strict' }): string {
  const parts = [`${name}=${encodeURIComponent(value)}`, `Path=${options.path ?? '/'}`, `SameSite=${options.sameSite ?? 'Lax'}`]
  if (options.httpOnly !== false) parts.push('HttpOnly')
  if (options.secure) parts.push('Secure')
  if (options.maxAge !== undefined) parts.push(`Max-Age=${options.maxAge}`)
  return parts.join('; ')
}

/** What may cross the wire. A saved audit travels compressed (about a tenth of its JSON), so 50,000 rows fit well under this. */
export const MAX_BODY = 25 * 1024 * 1024
/** How much of an over-limit body is read and thrown away, so the client is done sending and can read the 413. */
const MAX_DISCARD = 100 * 1024 * 1024
/** Forms that carry a few fields (sign-up, log-in, contact, team): nothing legitimate comes close. */
export const SMALL_BODY = 64 * 1024
/**
 * Request bodies held in memory at once, across every request. A handful of
 * parallel 25 MB uploads would otherwise be enough to run the process out of
 * memory and take the service down for every customer.
 */
export const MAX_BUFFERED = 160 * 1024 * 1024
let buffered = 0

/**
 * The client's address. Behind a proxy or load balancer the socket address is
 * the proxy's, so with `trustProxy` hops configured the address comes from
 * X-Forwarded-For, counted from the right: each trusted proxy appends the
 * address it saw, and anything further left is whatever the client claimed.
 */
export function clientIp(req: Pick<IncomingMessage, 'headers' | 'socket'>, trustProxy: number): string {
  const socketIp = req.socket.remoteAddress ?? 'unknown'
  if (trustProxy < 1) return socketIp
  const header = req.headers['x-forwarded-for']
  const hops = (Array.isArray(header) ? header.join(',') : (header ?? ''))
    .split(',')
    .map((h) => h.trim())
    .filter(Boolean)
  const candidate = hops[hops.length - trustProxy]
  return candidate && /^[\da-fA-F.:]{2,45}$/.test(candidate) ? candidate : socketIp
}

export async function toRequest(req: IncomingMessage, options: { trustProxy?: number; maxBody?: (path: string) => number } = {}): Promise<Request> {
  const url = new URL(req.url ?? '/', 'http://localhost')
  const maxBody = Math.min(MAX_BODY, options.maxBody?.(url.pathname) ?? MAX_BODY)
  const tooLarge = (options?: BodyOptions) => new HttpError(413, options?.tooLarge ?? 'Request too large', 'too_large')
  const bytes = (options?: BodyOptions) =>
    new Promise<Buffer>((resolve, reject) => {
      let chunks: Buffer[] = []
      let size = 0
      let held = 0
      let busy = false
      const release = () => {
        buffered -= held
        held = 0
      }
      req.on('data', (chunk: Buffer) => {
        size += chunk.length
        if (size <= maxBody && !busy) {
          if (buffered + chunk.length > MAX_BUFFERED) {
            // The server is already holding as much as it safely can: refuse this one, keep the rest alive.
            busy = true
            release()
            chunks = []
            reject(new HttpError(503, 'The server is busy. Try again in a minute.', 'busy'))
            setTimeout(() => req.destroy(), 1000).unref()
            return
          }
          buffered += chunk.length
          held += chunk.length
          chunks.push(chunk)
          return
        }
        // Keep reading without keeping it: closing the socket now would reach the
        // browser as a network failure instead of the 413, and it would retry forever.
        release()
        chunks = []
        if (size > MAX_DISCARD) {
          reject(tooLarge(options))
          setTimeout(() => req.destroy(), 1000).unref()
        }
      })
      req.on('end', () => {
        release()
        if (busy) return
        if (size > maxBody) reject(tooLarge(options))
        else resolve(Buffer.concat(chunks))
      })
      req.on('close', release)
      req.on('error', (err) => {
        release()
        reject(err)
      })
    })
  let raw: Promise<string> | null = null
  const text = (options?: BodyOptions) =>
    (raw ??= (async () => {
      const encoding = (req.headers['content-encoding'] ?? 'identity').toLowerCase()
      const body = await bytes(options)
      if (encoding === 'identity') return body.toString('utf8')
      if (encoding !== 'gzip' || !options?.maxDecompressed) throw new HttpError(415, 'This endpoint does not take a compressed body.')
      try {
        return (await gunzipAsync(body, { maxOutputLength: options.maxDecompressed })).toString('utf8')
      } catch (err) {
        if ((err as NodeJS.ErrnoException).code === 'ERR_BUFFER_TOO_LARGE') throw tooLarge(options)
        throw new HttpError(400, 'The compressed body could not be read.')
      }
    })())
  let cached: Promise<unknown> | null = null
  return {
    method: req.method ?? 'GET',
    url,
    headers: req.headers,
    cookies: parseCookies(req.headers.cookie),
    ip: clientIp(req, options.trustProxy ?? 0),
    text: () => text(),
    json<T>(options?: BodyOptions) {
      cached ??= text(options).then((body) => {
        if (!body) return {}
        try {
          return JSON.parse(body)
        } catch {
          throw new HttpError(400, 'Body must be JSON')
        }
      })
      return cached as Promise<T>
    },
  }
}

/** Compresses a large JSON answer (a saved audit is mostly repeated keys) for a client that accepts it. */
export async function compressed(response: Response, acceptEncoding: string | string[] | undefined): Promise<Response> {
  if (typeof response.body !== 'string' || response.body.length < 64 * 1024) return response
  if (!/\bgzip\b/.test(String(acceptEncoding ?? ''))) return response
  const body = await gzipAsync(response.body, { level: 1 })
  return { ...response, headers: { ...response.headers, 'Content-Encoding': 'gzip', Vary: 'Accept-Encoding' }, body }
}

export function writeResponse(res: ServerResponse, response: Response, options: { noStore?: boolean; hsts?: boolean } = {}): void {
  for (const [name, value] of Object.entries(HARDENING_HEADERS)) res.setHeader(name, value)
  // Account and financial data must not sit in a shared or browser cache.
  if (options.noStore) res.setHeader('Cache-Control', 'no-cache, no-store')
  if (options.hsts) res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains')
  for (const [name, value] of Object.entries(response.headers)) res.setHeader(name, value)
  res.statusCode = response.status
  res.end(response.body ?? undefined)
}

/**
 * A state-changing request a browser sent from another site. Session cookies
 * are SameSite=Lax, which already keeps them off cross-site POSTs; this is the
 * second lock, and it also covers a sibling subdomain (same-site, so Lax lets
 * the cookie through). Requests without these headers (curl, server-to-server
 * webhooks) are not browser-driven CSRF and pass.
 */
export function isCrossSiteWrite(req: Pick<Request, 'method' | 'headers'>, appOrigin: string, production: boolean): boolean {
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) return false
  if (req.headers['sec-fetch-site'] === 'cross-site') return true
  // Development may serve the app from another local port than APP_ORIGIN names, so only production pins the origin.
  if (!production) return false
  const origin = req.headers.origin
  if (!origin) return false
  return origin === 'null' || origin !== new URL(appOrigin).origin
}

/** Tiny fixed-window rate limiter for the credential endpoints. In-memory: one process, one map. */
export class RateLimiter {
  static readonly MAX_KEYS = 100_000
  private hits = new Map<string, { count: number; resetAt: number }>()
  private readonly limit: number
  private readonly windowMs: number
  private nextSweep = 0
  constructor(limit: number, windowMs: number) {
    this.limit = limit
    this.windowMs = windowMs
  }
  /** Counts one hit and says whether the key is still within its limit. */
  check(key: string): boolean {
    return this.record(key) <= this.limit
  }

  /** Whether the key is already over its limit, without counting this look. */
  blocked(key: string): boolean {
    const entry = this.hits.get(this.keyOf(key))
    return !!entry && entry.resetAt >= Date.now() && entry.count >= this.limit
  }

  /** Counts one hit (a failure, for limits that only count failures) and returns the count in this window. */
  record(key: string): number {
    key = this.keyOf(key)
    const now = Date.now()
    // Expired windows are dropped once per window, so keys from many addresses can't grow the map forever.
    if (now >= this.nextSweep) {
      for (const [k, e] of this.hits) if (e.resetAt < now) this.hits.delete(k)
      this.nextSweep = now + this.windowMs
    }
    const entry = this.hits.get(key)
    if (!entry || entry.resetAt < now) {
      // A flood of distinct keys inside one window: forget the oldest rather than grow without end.
      if (this.hits.size >= RateLimiter.MAX_KEYS) this.hits.delete(this.hits.keys().next().value!)
      this.hits.set(key, { count: 1, resetAt: now + this.windowMs })
      return 1
    }
    entry.count += 1
    return entry.count
  }

  /** Keys often carry an address the client typed: keep a fixed-size digest, never the string itself. */
  private keyOf(key: string): string {
    return key.length > 128 ? `h:${createHash('sha256').update(key).digest('base64url')}` : key
  }
}
