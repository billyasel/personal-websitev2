// Mechanical verification pass per CLAUDE.md.
// Needs the dev server running: npm run dev -- --port 5199
import puppeteer from 'puppeteer'

const URL = 'http://localhost:5199'
const SHOT_DIR = process.env.SHOT_DIR
const results = []
const check = (name, ok, detail = '') => {
  results.push({ name, ok, detail })
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`)
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const browser = await puppeteer.launch({
  headless: 'new',
  args: ['--use-gl=angle', '--enable-webgl', '--no-sandbox'],
})

// ---------- Desktop 1440px (walk mode default) ----------
const page = await browser.newPage()
await page.setViewport({ width: 1440, height: 900 })
const consoleErrors = []
const interactLogs = []
page.on('console', (msg) => {
  const text = msg.text()
  if (msg.type() === 'error') consoleErrors.push(text)
  if (text.startsWith('[interact]')) interactLogs.push(text)
})
page.on('pageerror', (err) => consoleErrors.push('pageerror: ' + err.message))

await page.goto(URL, { waitUntil: 'networkidle0', timeout: 30000 })
await page.waitForSelector('canvas', { timeout: 15000 })
await sleep(2500)

check('canvas mounts (desktop 1440px)', (await page.$('canvas')) !== null)

const glAlive = await page.evaluate(() => {
  const c = document.querySelector('canvas')
  const gl = c && (c.getContext('webgl2') || c.getContext('webgl'))
  return !!gl && !gl.isContextLost()
})
check('WebGL context not lost', glAlive)

// Scene actually drew something: a screenshot of a real scene compresses to
// far more bytes than a flat/blank frame. (Reading WebGL pixels back via
// drawImage is blank without preserveDrawingBuffer, so use the screenshot.)
const shotBuffer = await page.screenshot({
  path: SHOT_DIR ? `${SHOT_DIR}/desktop-initial.png` : undefined,
})
check(
  'scene renders geometry (screenshot entropy)',
  shotBuffer.length > 60000,
  `${(shotBuffer.length / 1024) | 0} KB png`,
)

const loaderGone = await page.evaluate(() => {
  const els = [...document.querySelectorAll('[aria-hidden]')]
  return !els.some(
    (el) =>
      el.textContent.includes('building the world') &&
      el.getAttribute('aria-hidden') === 'false',
  )
})
check('loading screen dismissed', loaderGone)

// --- First-person walk mode (no intro overlay: hint + click to walk) ---
const walkHint = (await page.$('[data-testid="walk-hint"]')) !== null
check('walk hint shown (walk is desktop default)', walkHint)

await page.mouse.click(720, 450) // lock the pointer
await sleep(600)
const locked = await page.evaluate(
  () => document.pointerLockElement?.tagName === 'CANVAS',
)
check('pointer lock engages on click', locked)

// All 10 interactables must be raycast targets in walk mode — including the
// textured ones that mount late inside <Suspense> (regression guard).
const hitTargets = await page.evaluate(() => window.__hitTargets)
check('all interactables registered for crosshair', hitTargets === 10, `${hitTargets}/10`)

const posBefore = await page.evaluate(() => window.__camPos?.slice())
await page.keyboard.down('KeyW')
await sleep(700)
await page.keyboard.up('KeyW')
const posAfterW = await page.evaluate(() => window.__camPos?.slice())
const movedW =
  posBefore && posAfterW && Math.hypot(posAfterW[0] - posBefore[0], posAfterW[2] - posBefore[2])
check('WASD moves the player', movedW > 0.5, `moved ${movedW?.toFixed(2)} units`)

await page.keyboard.down('ArrowLeft')
await sleep(400)
await page.keyboard.up('ArrowLeft')
const posAfterArrow = await page.evaluate(() => window.__camPos?.slice())
const movedArrow =
  posAfterW &&
  posAfterArrow &&
  Math.hypot(posAfterArrow[0] - posAfterW[0], posAfterArrow[2] - posAfterW[2])
check('arrow keys move the player', movedArrow > 0.3, `moved ${movedArrow?.toFixed(2)} units`)
if (SHOT_DIR) await page.screenshot({ path: `${SHOT_DIR}/desktop-walk.png` })

// Real users press Escape (browser-native pointer-lock exit); synthetic key
// events can't trigger that UI gesture in headless, so exit programmatically
// and verify the unlock event flows through the app (hint reappears).
await page.evaluate(() => document.exitPointerLock())
await sleep(500)
const unlocked = await page.evaluate(() => document.pointerLockElement === null)
const hintBack = (await page.$('[data-testid="walk-hint"]')) !== null
check('pointer unlock releases + hint returns', unlocked && hintBack)

// --- Switch to orbit mode and test click-to-open interaction ---
await page.$$eval('nav button', (btns) => {
  const b = btns.find((el) => el.textContent.includes('Orbit view'))
  if (b) b.click()
  return !!b
})
await sleep(1000)

// Scan a grid of points until an [interact] log fires (raycast proof).
let hitFound = false
const grid = []
for (let gx = 0.25; gx <= 0.8; gx += 0.05)
  for (let gy = 0.3; gy <= 0.85; gy += 0.05) grid.push([gx * 1440, gy * 900])
for (const [x, y] of grid) {
  const before = interactLogs.length
  await page.mouse.click(x, y)
  await sleep(60)
  if (interactLogs.length > before) {
    hitFound = true
    check(
      'raycast fires on click (orbit)',
      true,
      `${interactLogs[interactLogs.length - 1]} at (${x | 0},${y | 0})`,
    )
    break
  }
}
if (!hitFound) check('raycast fires on click (orbit)', false, 'no [interact] log from grid scan')

await sleep(500)
const panelOpen = await page.evaluate(() => {
  const dialog = document.querySelector('[role="dialog"]')
  return dialog && dialog.getAttribute('aria-hidden') === 'false'
})
check('content panel opens on click', !!panelOpen)
if (SHOT_DIR) await page.screenshot({ path: `${SHOT_DIR}/desktop-panel.png` })

await page.keyboard.press('Escape')
await sleep(500)
const panelClosed = await page.evaluate(() => {
  const dialog = document.querySelector('[role="dialog"]')
  return dialog && dialog.getAttribute('aria-hidden') === 'true'
})
check('content panel closes (Escape)', !!panelClosed)

const navButtons = await page.$$('nav button')
check('nav renders zone + mode buttons', navButtons.length >= 7, `${navButtons.length} buttons`)

// Zone fly-to in orbit mode.
await page.$$eval('nav button', (btns) => {
  const b = btns.find((el) => el.textContent === 'Study')
  if (b) b.click()
})
await sleep(2500)
if (SHOT_DIR) await page.screenshot({ path: `${SHOT_DIR}/desktop-study.png` })

// Text version toggle.
await page.$$eval('nav button', (btns) => {
  const b = btns.find((el) => el.textContent === 'Text version')
  if (b) b.click()
})
await sleep(400)
check(
  'manual text-version toggle works',
  (await page.$('[data-testid="fallback-view"]')) !== null,
)
if (SHOT_DIR) await page.screenshot({ path: `${SHOT_DIR}/desktop-fallback.png` })

check('no console errors (desktop)', consoleErrors.length === 0, consoleErrors.slice(0, 3).join(' | '))
await page.close()

// ---------- Mobile 375px (orbit default, no walk mode) ----------
const mobile = await browser.newPage()
await mobile.setViewport({ width: 375, height: 700, isMobile: true, hasTouch: true })
const mobileErrors = []
mobile.on('console', (m) => m.type() === 'error' && mobileErrors.push(m.text()))
mobile.on('pageerror', (err) => mobileErrors.push('pageerror: ' + err.message))
await mobile.goto(URL, { waitUntil: 'networkidle0', timeout: 30000 })
await mobile.waitForSelector('canvas', { timeout: 15000 })
await sleep(2000)
check('canvas mounts (mobile 375px)', (await mobile.$('canvas')) !== null)
const mobileWalkHint = (await mobile.$('[data-testid="walk-hint"]')) !== null
check('mobile defaults to orbit (no walk hint)', !mobileWalkHint)
const mobileWalkToggle = await mobile.$$eval('nav button', (btns) =>
  btns.some((b) => b.textContent.includes('Walk mode') || b.textContent.includes('Orbit view')),
)
check('mobile hides walk toggle', !mobileWalkToggle)
if (SHOT_DIR) await mobile.screenshot({ path: `${SHOT_DIR}/mobile-initial.png` })
check('no console errors (mobile)', mobileErrors.length === 0, mobileErrors.slice(0, 3).join(' | '))
await mobile.close()

// ---------- Reduced motion ----------
const rm = await browser.newPage()
await rm.setViewport({ width: 1440, height: 900 })
await rm.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }])
await rm.goto(URL, { waitUntil: 'networkidle0', timeout: 30000 })
await sleep(500)
check(
  'reduced-motion fallback renders',
  (await rm.$('[data-testid="fallback-view"]')) !== null,
)
const rmOptIn = await rm.$$eval('button', (btns) =>
  btns.some((b) => b.textContent.includes('View the 3D version')),
)
check('reduced-motion offers 3D opt-in', rmOptIn)
if (SHOT_DIR) await rm.screenshot({ path: `${SHOT_DIR}/reduced-motion.png` })
await rm.close()

await browser.close()

const failed = results.filter((r) => !r.ok)
console.log(`\n${results.length - failed.length}/${results.length} checks passed`)
process.exit(failed.length ? 1 : 0)
