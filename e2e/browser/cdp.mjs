// A small Chrome DevTools Protocol driver for the browser journeys. No dependencies: Node 24's fetch and WebSocket.
// Every launch gets a new, empty Chrome profile in a temp folder, deleted on close, so personas never share cookies.
// It records console errors, page exceptions, failed requests (>= 400 or network errors) and every request made.
import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync, rmSync, writeFileSync, mkdirSync } from 'node:fs'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/** A free TCP port on 127.0.0.1. */
export const freePort = () => new Promise((resolve, reject) => {
  const server = createServer()
  server.once('error', reject)
  server.listen(0, '127.0.0.1', () => { const { port } = server.address(); server.close(() => resolve(port)) })
})

/** CHROME_PATH, else the usual install locations for Windows, macOS and Linux. */
export function chromePath() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH
  const candidates = [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    process.env.LOCALAPPDATA && join(process.env.LOCALAPPDATA, 'Google/Chrome/Application/chrome.exe'),
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  ].filter(Boolean)
  const found = candidates.find((p) => existsSync(p))
  if (!found) throw new Error('No Chrome found. Set CHROME_PATH to a Chrome or Chromium executable.')
  return found
}

/** E2E_VIEWPORT=390x844 runs every journey at that size unless a journey asks for one (a mobile viewport below 768 px wide, not a device test). */
function viewportFromEnv() {
  const m = /^(\d+)x(\d+)$/.exec(process.env.E2E_VIEWPORT ?? '')
  return m ? { width: Number(m[1]), height: Number(m[2]) } : {}
}

/**
 * Starts headless Chrome (or CHROME_PATH, e.g. Edge) with a fresh profile and returns a page driver.
 * `shots` is the folder screenshots go to; `name` labels them. Below 768 px wide the page is emulated as mobile
 * (viewport meta, touch), which is still a desktop browser at a phone's size.
 */
export async function launch(options = {}) {
  const { name = 'browser', shots, width = 1366, height = 900 } = { ...viewportFromEnv(), ...options }
  const mobile = options.mobile ?? width < 768
  const port = await freePort()
  const profile = mkdtempSync(join(tmpdir(), 'reclaim-e2e-profile-'))
  const proc = spawn(chromePath(), ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--no-first-run',
    '--no-default-browser-check', '--disable-extensions', '--disable-sync', '--disable-background-networking',
    '--disable-component-update', '--metrics-recording-only', '--no-pings', `--window-size=${width},${height}`, 'about:blank'], { stdio: 'ignore' })
  let page
  for (let i = 0; i < 100 && !page; i++) {
    try { page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page') } catch { /* starting */ }
    if (!page) await sleep(150)
  }
  if (!page) { proc.kill(); throw new Error('Chrome did not start') }
  const ws = new WebSocket(page.webSocketDebuggerUrl)
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject })

  let id = 0
  const pending = new Map()
  /** network: one entry per request, with what caused it and whether it carried a body. */
  const log = { console: [], exceptions: [], failed: [], requests: [], network: [] }
  const byRequest = new Map()
  ws.onmessage = (event) => {
    const m = JSON.parse(event.data)
    if (m.id && pending.has(m.id)) {
      const { resolve, reject } = pending.get(m.id)
      pending.delete(m.id)
      if (m.error) reject(new Error(m.error.message)); else resolve(m.result)
      return
    }
    const p = m.params
    if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(p.type)) log.console.push(`${p.type}: ${p.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 300)}`)
    if (m.method === 'Runtime.exceptionThrown') log.exceptions.push((p.exceptionDetails.exception?.description ?? p.exceptionDetails.text).slice(0, 400))
    if (m.method === 'Network.requestWillBeSent') {
      log.requests.push(`${p.request.method} ${p.request.url}`)
      const initiator = p.initiator?.url ?? p.initiator?.stack?.callFrames?.[0]?.url ?? p.documentURL
      const entry = { method: p.request.method, url: p.request.url, type: p.type, initiator, body: p.request.hasPostData ? (p.request.postData?.length ?? 'yes') : 0, status: null }
      byRequest.set(p.requestId, entry)
      log.network.push(entry)
    }
    if (m.method === 'Network.responseReceived') {
      const entry = byRequest.get(p.requestId)
      if (entry) entry.status = p.response.status
      if (p.response.status >= 400) log.failed.push(`${p.response.status} ${p.response.url}`)
    }
    if (m.method === 'Network.loadingFailed' && !p.canceled) log.failed.push(`failed ${p.errorText} ${byRequest.get(p.requestId)?.url ?? p.requestId}`)
  }
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const i = ++id
    pending.set(i, { resolve, reject })
    ws.send(JSON.stringify({ id: i, method, params }))
  })
  for (const domain of ['Page', 'Runtime', 'Network', 'DOM']) await send(`${domain}.enable`)
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile })
  if (mobile) await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 })

  const evaluate = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })
    if (r.exceptionDetails) throw new Error(`evaluate: ${r.exceptionDetails.exception?.description ?? r.exceptionDetails.text}`)
    return r.result.value
  }
  const setValue = (selectorExpr, value) => `(() => { const e = ${selectorExpr}; if (!e) return false;
    const proto = e.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : e.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(e, ${JSON.stringify(value)});
    for (const t of ['input', 'change', 'blur']) e.dispatchEvent(new Event(t, { bubbles: true })); return true })()`
  const fieldByLabel = (label, within) => `[...document.querySelector(${JSON.stringify(within)}).querySelectorAll('input,textarea,select')].find((e) => e.labels && e.labels[0] && e.labels[0].innerText.trim().startsWith(${JSON.stringify(label)}))`

  const api = {
    send, evaluate, log, name,
    async goto(url, settle = 1000) { await send('Page.navigate', { url }); await sleep(settle); await api.waitFor('document.readyState === "complete"', 20000) },
    async waitFor(expression, timeout = 10000) {
      const start = Date.now()
      while (Date.now() - start < timeout) {
        try { if (await evaluate(`!!(${expression})`)) return true } catch { /* navigating */ }
        await sleep(150)
      }
      throw new Error(`timed out waiting for ${expression}`)
    },
    /** Waits until the page text under `selector` matches `pattern`. */
    async waitForText(pattern, { within = 'body', timeout = 10000 } = {}) {
      const start = Date.now()
      while (Date.now() - start < timeout) {
        const text = await api.text(within).catch(() => '')
        if (pattern.test(text)) return text
        await sleep(200)
      }
      throw new Error(`timed out waiting for ${pattern} in ${within}`)
    },
    text: (selector = 'body') => evaluate(`(document.querySelector(${JSON.stringify(selector)}) || {}).innerText || ''`),
    /** Page text with runs of whitespace collapsed. */
    async flat(selector = 'body') { return (await api.text(selector)).replace(/\s+/g, ' ') },
    /** Clicks the first visible control whose name matches: a regex source by default, or the exact name. */
    async click(match, { within = 'body', exact = false } = {}) {
      const clicked = await evaluate(`(() => {
        const root = document.querySelector(${JSON.stringify(within)}); if (!root) return null;
        const re = ${exact ? 'null' : `new RegExp(${JSON.stringify(match)}, 'i')`}; const want = ${JSON.stringify(match)};
        const name = (e) => (e.getAttribute('aria-label') || e.innerText || e.textContent || '').trim().replace(/\\s+/g, ' ');
        const visible = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden' };
        const el = [...root.querySelectorAll('button,a,[role=button],[role=tab],[role=menuitem],[role=option],summary,label')].find((e) => visible(e) && (re ? re.test(name(e)) : name(e) === want));
        if (!el) return null; el.scrollIntoView({ block: 'center' }); el.click(); return name(el) })()`)
      if (!clicked) throw new Error(`click: nothing matches ${match} in ${within}`)
      await sleep(400)
      return clicked
    },
    /** Names of the buttons and links under `selector`, with " [disabled]" on disabled ones. */
    buttons: (selector = 'body') => evaluate(`[...document.querySelector(${JSON.stringify(selector)}).querySelectorAll('button,a')].map((e) => (e.innerText || e.getAttribute('aria-label') || '').trim().replace(/\\s+/g, ' ').slice(0, 80) + (e.disabled ? ' [disabled]' : '')).filter(Boolean)`),
    /** Sets a React-controlled field found by the start of its label text. */
    async setByLabel(label, value, within = 'body') {
      if (!(await evaluate(setValue(fieldByLabel(label, within), value)))) throw new Error(`setByLabel: no field labelled ${label}`)
      await sleep(150)
    },
    async tick(label, within = 'body') {
      const ok = await evaluate(`(() => { const e = [...document.querySelector(${JSON.stringify(within)}).querySelectorAll('input[type=checkbox],input[type=radio]')].find((e) => e.labels && e.labels[0] && e.labels[0].innerText.trim().startsWith(${JSON.stringify(label)})); if (!e) return false; if (!e.checked) e.click(); return true })()`)
      if (!ok) throw new Error(`tick: no box labelled ${label}`)
      await sleep(150)
    },
    async tickAll(within = 'main') { await evaluate(`[...document.querySelector(${JSON.stringify(within)}).querySelectorAll('input[type=checkbox]')].filter((c) => !c.checked && !c.disabled).forEach((c) => c.click())`); await sleep(300) },
    async upload(selector, files) {
      const { root } = await send('DOM.getDocument', { depth: -1, pierce: true })
      const { nodeId } = await send('DOM.querySelector', { nodeId: root.nodeId, selector })
      if (!nodeId) throw new Error(`upload: no ${selector}`)
      await send('DOM.setFileInputFiles', { nodeId, files })
      await sleep(1000)
    },
    async key(key) {
      const code = { Escape: 27, Enter: 13, Tab: 9 }[key] ?? key.toUpperCase().charCodeAt(0)
      await send('Input.dispatchKeyEvent', { type: 'keyDown', key, code: key.length === 1 ? `Key${key.toUpperCase()}` : key, text: key.length === 1 ? key : undefined, windowsVirtualKeyCode: code })
      await send('Input.dispatchKeyEvent', { type: 'keyUp', key, code: key.length === 1 ? `Key${key.toUpperCase()}` : key, windowsVirtualKeyCode: code })
      await sleep(300)
    },
    async hashTo(hash, settle = 1200) { await evaluate(`location.hash = ${JSON.stringify(hash)}`); await sleep(settle) },
    async reload(settle = 2500) { await evaluate('location.reload()'); await sleep(settle); await api.waitFor('document.readyState === "complete"', 20000) },
    async shot(label) {
      if (!shots) return null
      mkdirSync(shots, { recursive: true })
      const { data } = await send('Page.captureScreenshot', { format: 'png' })
      const file = join(shots, `${name}-${label}.png`.replace(/[^a-z0-9._-]+/gi, '_'))
      writeFileSync(file, Buffer.from(data, 'base64'))
      return file
    },
    /** Accessibility sanity: unlabelled controls, duplicate ids, the h1, horizontal overflow. */
    a11y: () => evaluate(`(() => {
      const name = (e) => (e.getAttribute('aria-label') || (e.getAttribute('aria-labelledby') && document.getElementById(e.getAttribute('aria-labelledby'))?.innerText) || e.innerText || e.getAttribute('title') || e.value || '').trim();
      const visible = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 };
      const unlabelled = [...document.querySelectorAll('button,a[href],[role=button]')].filter(visible).filter((e) => !name(e) && !e.querySelector('img[alt]:not([alt=""]),svg[aria-label],[aria-label]')).length;
      const unlabelledInputs = [...document.querySelectorAll('input:not([type=hidden]),select,textarea')].filter(visible).filter((e) => !(e.labels && e.labels.length) && !e.getAttribute('aria-label') && !e.getAttribute('aria-labelledby')).length;
      const ids = {}; for (const e of document.querySelectorAll('[id]')) ids[e.id] = (ids[e.id] || 0) + 1;
      return { title: document.title, h1: [...document.querySelectorAll('h1')].map((h) => h.innerText.trim()).slice(0, 3), unlabelled, unlabelledInputs, dupIds: Object.keys(ids).filter((k) => ids[k] > 1).slice(0, 8), overflowX: document.documentElement.scrollWidth > innerWidth + 1 } })()`),
    where: () => evaluate('location.pathname + location.search + location.hash'),
    async close() {
      try { await send('Browser.close') } catch { /* already closed */ }
      ws.close()
      await sleep(400)
      try { proc.kill() } catch { /* gone */ }
      for (let i = 0; i < 5; i++) { try { rmSync(profile, { recursive: true, force: true }); break } catch { await sleep(300) } }
    },
  }
  return api
}
