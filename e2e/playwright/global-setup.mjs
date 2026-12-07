// Starts the disposable stack once for every spec and hands its addresses over in E2E_APP / E2E_API.
import { startStack } from '../browser/stack.mjs'

export default async function globalSetup() {
  const stack = await startStack({ log: (line) => console.log(line) })
  process.env.E2E_APP = stack.app
  process.env.E2E_API = stack.api
  // The dev server compiles the app on its first request; do that here, not inside a test's timeout.
  for (let i = 0; i < 60; i++) {
    try { if ((await fetch(`${stack.app}/src/main.tsx`)).ok) break } catch { /* still starting */ }
    await new Promise((resolve) => setTimeout(resolve, 1000))
  }
  return async () => { await stack.stop() }
}
