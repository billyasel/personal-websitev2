import puppeteer from 'puppeteer'
const SHOT_DIR = process.env.SHOT_DIR
const browser = await puppeteer.launch({ headless: 'new', args: ['--use-gl=angle', '--no-sandbox'] })
const page = await browser.newPage()
await page.setViewport({ width: 1440, height: 900 })
await page.goto('http://localhost:5199', { waitUntil: 'networkidle0' })
await page.waitForSelector('canvas')
await new Promise((r) => setTimeout(r, 2500))
await page.screenshot({ path: `${SHOT_DIR}/z-default.png` })
for (const zone of ['Workshop', 'Gym Corner', 'Community Hall', 'Study', 'Front Gate']) {
  await page.$$eval('nav button', (btns, z) => btns.find((b) => b.textContent === z)?.click(), zone)
  await new Promise((r) => setTimeout(r, 3000))
  await page.screenshot({ path: `${SHOT_DIR}/z-${zone.toLowerCase().replace(' ', '-')}.png` })
}
await browser.close()
console.log('done')
