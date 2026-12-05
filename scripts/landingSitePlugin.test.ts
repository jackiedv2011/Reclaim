// @vitest-environment node
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { APP_PAGES } from './landingSitePlugin.ts'

// Run 3 §4: in the production build every address the React app routes must get the app page; anything else gets
// the marketing home page. An invitation link (/invite) fell into the second group, so invited people could not join.
describe('production build app pages', () => {
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8')
  const block = app.slice(app.indexOf('const ROUTES'), app.indexOf('\n}\n', app.indexOf('const ROUTES')))
  const routes = [...block.matchAll(/^\s*'\/([^']*)':/gm)].map((m) => m[1]).filter((r) => r !== '')

  it('reads the app routes from App.tsx', () => {
    expect(routes).toContain('audit')
    expect(routes).toContain('invite')
  })

  it('writes the app page at every app route, including the invitation link', () => {
    expect(routes.filter((r) => !APP_PAGES.includes(r))).toEqual([])
    expect(APP_PAGES).toContain('invite')
  })
})
