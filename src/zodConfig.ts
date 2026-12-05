import { config } from 'zod'

/**
 * Zod speeds up parsing with `new Function`, after probing whether it may. Under
 * the site's Content Security Policy (no 'unsafe-eval', server/http.ts) that probe
 * is a policy violation, so the browser build runs Zod without it. Imported first
 * in main.tsx, before any schema parses. The server keeps the faster path.
 */
config({ jitless: true })
