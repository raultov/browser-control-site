/** Runs the Lighthouse CLI against a URL, or against a local production build. */
import { execFile, spawn } from 'node:child_process'
import { mkdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'
import { promisify } from 'node:util'
import { ROOT } from './load-ts.mjs'

export const REPORTS = join(ROOT, '.lighthouse')
const LOCAL_URL = 'http://localhost:4173/'
const bin = (name) => join(ROOT, 'node_modules', '.bin', name)

/** Calls `run(url)`; without a URL it serves dist/ for as long as that takes. */
export async function withTarget(url, run) {
  if (url) return run(url)

  const preview = spawn(bin('vite'), ['preview', '--port', '4173', '--strictPort'], { cwd: ROOT })
  let failure = ''
  preview.stderr.on('data', (chunk) => (failure += chunk))
  try {
    for (let attempt = 0; ; attempt += 1) {
      if (preview.exitCode !== null) throw new Error(`vite preview stopped: ${failure.trim()}`)
      const isUp = await fetch(LOCAL_URL).then(
        (response) => response.ok,
        () => false,
      )
      if (isUp) break
      if (attempt === 50) throw new Error(`${LOCAL_URL} did not answer. Run pnpm build first`)
      await sleep(200)
    }
    return await run(LOCAL_URL)
  } finally {
    preview.kill()
  }
}

/**
 * One run in a clean profile. Extensions are off because they change the page:
 * one that adds an element of its own fails the accessibility tree audit.
 *
 * @returns {Promise<object>} the Lighthouse result
 */
export async function lighthouse(url, { name, categories, preset, chromeFlags = [] }) {
  await mkdir(REPORTS, { recursive: true })
  const output = join(REPORTS, name)
  await promisify(execFile)(
    bin('lighthouse'),
    [
      url,
      `--chrome-flags=${['--headless', '--disable-extensions', ...chromeFlags].join(' ')}`,
      `--only-categories=${categories.join(',')}`,
      ...(preset ? [`--preset=${preset}`] : []),
      '--output=json',
      '--output=html',
      `--output-path=${output}`,
      '--quiet',
    ],
    { cwd: ROOT, maxBuffer: 32 * 1024 * 1024 },
  )
  return JSON.parse(await readFile(`${output}.report.json`, 'utf-8'))
}
