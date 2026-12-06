// Runs the browser journeys against a disposable local stack.
//   node e2e/browser/run.mjs                 every journey
//   node e2e/browser/run.mjs guest team      only these
// Results, screenshots and the request log go to e2e/.artifacts/<timestamp>/ (git-ignored). Exit code 1 if any check
// fails or a journey throws. Passwords are generated per run, never printed, and scrubbed from everything written.
import { mkdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { launch } from './cdp.mjs'
import { JOURNEYS } from './journeys.mjs'
import { NETWORK_JOURNEYS } from './network.mjs'
import { startStack } from './stack.mjs'

const ALL = { ...JOURNEYS, ...NETWORK_JOURNEYS }
const DEFAULT = Object.keys(JOURNEYS)
const wanted = process.argv.slice(2)
const unknown = wanted.filter((name) => !ALL[name])
if (unknown.length) { console.error(`Unknown journey: ${unknown.join(', ')}. Known: ${Object.keys(ALL).join(', ')}`); process.exit(2) }
const names = wanted.length ? wanted : DEFAULT

const here = import.meta.dirname
const outDir = resolve(here, '../.artifacts', new Date().toISOString().replace(/[:.]/g, '-'))
mkdirSync(outDir, { recursive: true })
const secrets = new Set()
const scrub = (text) => [...secrets].reduce((t, s) => t.split(s).join('<secret>'), text)
const say = (line) => console.log(scrub(line))

const stack = await startStack({ log: say })
// The dev server compiles the app on first request; load it once so the first journey is not timed against that.
{
  const warm = await launch({ name: 'warm-up', shots: join(outDir, 'shots') })
  const started = Date.now()
  try {
    await warm.goto(`${stack.app}/audit?sample=1`, 1000)
    await warm.waitFor('location.hash.startsWith("#/home") && document.querySelector("main")', 180000)
    say(`warm-up: app ready in ${Math.round((Date.now() - started) / 1000)}s`)
  } catch (err) {
    say(`warm-up: app not ready after ${Math.round((Date.now() - started) / 1000)}s (${String(err?.message ?? err).slice(0, 120)})`)
  } finally { await warm.close() }
}
const results = {}
let failed = 0
try {
  for (const name of names) {
    const checks = []
    const notes = {}
    const browsers = []
    const ctx = {
      app: stack.app,
      mailbox: stack.mailbox,
      fixture: (file) => resolve(here, 'fixtures', file),
      browser: async (persona, size = {}) => { const b = await launch({ ...size, name: `${name}-${persona}`, shots: join(outDir, 'shots') }); browsers.push(b); return b },
      check: (id, ok, detail) => { checks.push({ id, ok: !!ok, detail: detail ?? null }); say(`  ${ok ? 'PASS' : 'FAIL'}  ${id}`) },
      note: (key, value) => { notes[key] = value },
      secret: (...values) => values.forEach((v) => secrets.add(v)),
    }
    say(`journey ${name}`)
    let error = null
    const started = Date.now()
    try {
      await ALL[name](ctx)
    } catch (err) {
      error = String(err?.stack ?? err).slice(0, 1200)
      say(`  ERROR ${String(err?.message ?? err).slice(0, 300)}`)
      for (const b of browsers) await b.shot('error').catch(() => {})
    }
    const pages = browsers.map((b) => ({ name: b.name, exceptions: b.log.exceptions, failed: b.log.failed, console: b.log.console.slice(0, 40), network: b.log.network }))
    for (const b of browsers) await b.close()
    const bad = checks.filter((c) => !c.ok).length + (error ? 1 : 0)
    failed += bad
    results[name] = { ok: bad === 0, seconds: Math.round((Date.now() - started) / 1000), checks, error, notes, pages }
  }
} finally {
  writeFileSync(join(outDir, 'results.json'), scrub(JSON.stringify(results, null, 1)))
  writeFileSync(join(outDir, 'stack.log'), scrub(stack.output.join('\n')))
  // What this run was: which server build, which browser binary, which viewport. Reports cite this, not memory.
  writeFileSync(join(outDir, 'run.json'), JSON.stringify({ journeys: names, stack: stack.production ? 'production build (dist/, NODE_ENV=production)' : 'dev (Vite + API)', browser: process.env.CHROME_PATH || 'default Chrome', viewport: process.env.E2E_VIEWPORT || 'journey default', outboundRefused: stack.refused?.() ?? null }, null, 1))
  await stack.stop()
}
if (stack.refused?.().length) say(`OUTBOUND REQUESTS REFUSED by the production server:\n${stack.refused().join('\n')}`)
const summary = Object.entries(results).map(([n, r]) => `${r.ok ? 'ok  ' : 'FAIL'} ${n}: ${r.checks.filter((c) => c.ok).length}/${r.checks.length} checks${r.error ? ', threw' : ''} (${r.seconds}s)`)
say(`\n${summary.join('\n')}\nartifacts: ${outDir}`)
process.exit(failed ? 1 : 0)
