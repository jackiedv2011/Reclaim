// Run 3 §3: the brand fonts are served by Reclaim itself. On each page, every font family that visible text asks for
// first must be either a face the page loaded from its own origin or a font the operating system provides (named
// below). A family that is neither silently falls back, which is what Q12 left behind. No font, or anything else,
// may be fetched from another host. Desktop and a mobile viewport; screenshots are the before/after evidence.
import { sleep } from './cdp.mjs'
import { openSample } from './flows.mjs'

/** Families that are the platform's own, not a missing web font. */
const SYSTEM = new Set(['ui-sans-serif', 'system-ui', 'sans-serif', 'serif', 'monospace', 'ui-monospace', 'cursive', '-apple-system',
  'BlinkMacSystemFont', 'Segoe UI', 'Segoe UI Variable', 'Roboto', 'Helvetica', 'Helvetica Neue', 'Arial', 'Georgia', 'Times New Roman',
  'SFMono-Regular', 'SF Mono', 'Menlo', 'Consolas', 'inherit', 'initial'])

const SURVEY = `(async () => {
  await document.fonts.ready
  const loaded = new Set([...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/^["']|["']$/g, '')))
  const asked = {}
  for (const e of document.querySelectorAll('body *')) {
    if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue
    const r = e.getBoundingClientRect()
    if (!r.width || !r.height || getComputedStyle(e).visibility === 'hidden') continue
    const first = getComputedStyle(e).fontFamily.split(',')[0].trim().replace(/^["']|["']$/g, '')
    const w = getComputedStyle(e).fontWeight
    asked[first] ??= { count: 0, sample: (e.textContent || '').trim().slice(0, 40), weights: [] }
    asked[first].count++
    if (!asked[first].weights.includes(w)) asked[first].weights.push(w)
  }
  return { loaded: [...loaded].sort(), asked }
})()`

// The marketing pages still load their motion libraries from public CDNs (Run 3 §3: needed by main.js, and vendoring
// them is a new dependency this run was not approved to add). Exactly these scripts, and nothing else, may come from
// another host there; fonts never may.
const MARKETING_SCRIPTS = /^https:\/\/(cdnjs\.cloudflare\.com\/ajax\/libs\/gsap\/3\.13\.0\/(gsap|ScrollTrigger)\.min\.js|cdn\.jsdelivr\.net\/npm\/lenis@1\.3\.4\/dist\/lenis\.min\.js)$/

async function survey(ctx, b, label, from, { allowOutside = null } = {}) {
  const own = new URL(ctx.app).host
  const { loaded, asked } = await b.evaluate(SURVEY)
  const missing = Object.keys(asked).filter((f) => !loaded.includes(f) && !SYSTEM.has(f))
  const fontFiles = b.log.network.slice(from).filter((r) => r.type === 'Font')
  const outsideAll = b.log.network.slice(from).filter((r) => /^https?:/.test(r.url) && new URL(r.url).host !== own)
  const outside = outsideAll.filter((r) => !(allowOutside && allowOutside.test(r.url) && r.method === 'GET' && !r.body))
  ctx.note(label, { asked, loaded, outsideAllowed: outsideAll.filter((r) => !outside.includes(r)).map((r) => r.url), fonts: fontFiles.map((r) => `${r.status} ${new URL(r.url).host === own ? '' : new URL(r.url).host}${new URL(r.url).pathname}`) })
  ctx.check(`${label}: every first-choice font is self-hosted and loaded, or a system font`, missing.length === 0, missing.map((f) => `${f} (${asked[f].count}× e.g. "${asked[f].sample}")`))
  // 304: the browser revalidated a font it already had from an earlier page, still from Reclaim.
  ctx.check(`${label}: fonts come from Reclaim and nothing comes from another host`, outside.length === 0 && fontFiles.every((r) => r.status === 200 || r.status === 304), outside.map((r) => r.url.slice(0, 90)))
  await b.shot(label.replace(/\W+/g, '-'))
}

const MARKETING = ['/', '/pricing', '/security', '/how-it-works', '/guides', '/about']

export async function fonts(ctx) {
  const sizes = { desktop: { width: 1366, height: 900 }, mobile: { width: 390, height: 844 } }
  const browsers = []
  for (const [size, viewport] of Object.entries(sizes)) {
    const b = await ctx.browser(size, viewport)
    browsers.push(b)
    for (const path of MARKETING) {
      const from = b.log.network.length
      await b.goto(ctx.app + path, 2500)
      await survey(ctx, b, `${size} marketing ${path}`, from, { allowOutside: MARKETING_SCRIPTS })
    }
    for (const path of ['/login', '/signup']) {
      const from = b.log.network.length
      await b.goto(ctx.app + path, 2000)
      await survey(ctx, b, `${size} ${path}`, from)
    }
    let from = b.log.network.length
    await openSample(b, ctx.app)
    await sleep(800)
    await survey(ctx, b, `${size} sample home`, from)
    from = b.log.network.length
    await b.hashTo('#/findings', 1500)
    await survey(ctx, b, `${size} findings`, from)
    from = b.log.network.length
    await b.evaluate('document.querySelector(".mf-tr[aria-label]").click()')
    await sleep(900)
    await b.click('^Open as page$')
    await sleep(1200)
    await survey(ctx, b, `${size} finding page`, from)
    from = b.log.network.length
    await b.hashTo('#/home', 800)
    await b.click('^Import payments$', { within: 'main' })
    await b.waitFor('document.querySelector("[role=dialog]")', 10000)
    await sleep(800)
    await survey(ctx, b, `${size} import dialog`, from)
  }
  return browsers
}
