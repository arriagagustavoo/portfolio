/* eslint-disable @typescript-eslint/no-require-imports */
// Case study screenshots, share images and a short clip for one client site, from its shot list in scripts/shots/<slug>.cjs
// usage: node scripts/client-shots.cjs <slug> [shots|clip]
// PW = path to playwright, FFMPEG = path to ffmpeg (Remotion ships one), both needed only if not on the default paths
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process')
const { chromium } = require(process.env.PW || path.join(os.homedir(), '.claude/skills/playwright-skill/node_modules/playwright'))
const sharp = require('sharp')

const [slug, only] = process.argv.slice(2)
const cfg = require(`./shots/${slug}.cjs`)
const root = path.join(__dirname, '..', 'public'), out = path.join(root, 'images/projects', slug)
fs.mkdirSync(out, { recursive: true })
// `desk` in a shot list changes the window (TEF is 16:9: at 16:10 its hero card covers the headline's end)
const DESK = { viewport: cfg.desk ?? { width: 1440, height: 900 }, deviceScaleFactor: 1.5 }
// 798 tall: the gallery's iphone frame draws the status bar above it
const PHONE = { viewport: { width: 393, height: 798 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }

async function open(browser, size, extra) {
  const ctx = await browser.newContext({ ...size, locale: cfg.locale, storageState: cfg.state, ...extra })
  await ctx.route(cfg.block ?? /_vercel\/|relay-|googletagmanager|google-analytics|posthog/, r => r.abort()) // never count our visits in the client's analytics
  return ctx.newPage()
}

/** scroll in steps so one-shot reveals fire on the way down */
async function scrollTo(page, y) {
  const from = await page.evaluate(() => scrollY)
  for (let i = 1; i <= 8; i++) { await page.evaluate(v => window.scrollTo(0, v), from + ((y - from) * i) / 8); await page.waitForTimeout(90) }
}

async function shoot(browser, size, suffix) {
  const page = await open(browser, size), errors = []
  if (cfg.time) await page.clock.setFixedTime(new Date(cfg.time)) // sites that change with the hour (open / closed)
  page.on('pageerror', e => errors.push(e.message))
  for (const s of cfg.shots) {
    if (process.env.ONLY && !process.env.ONLY.split(',').includes(s.name)) continue
    if (suffix && s.phone === false) continue
    if (!suffix) await page.setViewportSize(s.size ?? DESK.viewport)
    await page.goto(cfg.url + s.path, { waitUntil: 'load' }); await page.waitForTimeout(cfg.settle ?? 3500)
    if (s.find || s.sel) {
      const y = await page.evaluate(([text, sel, off]) => {
        const el = sel ? document.querySelector(sel) : [...document.querySelectorAll('h1,h2,h3,p,button,a')].find(e => e.textContent.trim().startsWith(text))
        return el ? el.getBoundingClientRect().top + scrollY - off : -1
      }, [s.find, s.sel, suffix ? (s.phoneOffset ?? 90) : (s.offset ?? 140)])
      if (y === -1) throw new Error(`${s.name}: can't find "${s.find ?? s.sel}" on ${s.path}. The site changed, fix the shot list`)
      await scrollTo(page, Math.max(0, y))
    }
    if (s.do) await s.do(page, !!suffix)
    await page.waitForTimeout(1800)
    let png = await page.screenshot()
    // a scrolled phone page can come back with a see-through strip where the browser's bar was: shoot it taller and cut that part off
    if (suffix && !(await sharp(png).stats()).isOpaque) {
      const extra = 70, { width, height } = PHONE.viewport
      await page.setViewportSize({ width, height: height + extra }); await page.evaluate(n => window.scrollBy(0, -n), extra); await page.waitForTimeout(900)
      png = await sharp(await page.screenshot()).extract({ left: 0, top: extra * 3, width: width * 3, height: height * 3 }).removeAlpha().png().toBuffer()
      await page.setViewportSize(PHONE.viewport)
    }
    await sharp(png).flatten({ background: '#000' }).webp({ quality: 82 }).toFile(path.join(out, s.name + suffix + '.webp'))
    if (!suffix && !s.size && s.name === cfg.shots[0].name) for (const q of ['', '-es']) {
      await sharp(png).resize(1200, 630, { fit: 'cover', position: 'top' }).jpeg({ quality: 85 }).toFile(path.join(root, 'og', `work-${slug}${q}.jpg`))
    }
    console.log('shot', s.name + suffix)
  }
  if (errors.length) console.log('PAGE ERRORS', errors)
  await page.context().close()
}

/** frames straight from the browser with their timestamps, so the clip stays sharp (Playwright's own recorder is blurry) */
async function clip(browser) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'clip-')), frames = []
  const page = await open(browser, { viewport: DESK.viewport, deviceScaleFactor: 1 })
  const cdp = await page.context().newCDPSession(page)
  cdp.on('Page.screencastFrame', f => {
    const file = path.join(tmp, `${String(frames.length).padStart(5, '0')}.jpg`)
    fs.writeFileSync(file, Buffer.from(f.data, 'base64')); frames.push([file, f.metadata.timestamp])
    cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {})
  })
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: 1440, maxHeight: DESK.viewport.height })
  await page.goto(cfg.url + '/', { waitUntil: 'load' })
  await cfg.clip(page)
  await cdp.send('Page.stopScreencast')
  const start = frames.findIndex(([f]) => fs.statSync(f).size > 30000) // skip the blank frames before first paint
  const from = (frames[Math.max(0, start)]?.[1] ?? 0) + (cfg.clipFrom ?? 0) // clipFrom: seconds to drop from the front (a slow hero)
  const use = frames.slice(Math.max(0, start)).filter(([, t]) => t >= from)
  const list = path.join(tmp, 'list.txt')
  fs.writeFileSync(list, use.map(([f, t], i) => `file '${f.replace(/\\/g, '/')}'\nduration ${Math.max(0.016, (use[i + 1]?.[1] ?? t + 1.2) - t).toFixed(3)}`).join('\n'))
  const ffmpeg = process.env.FFMPEG || path.join(os.homedir(), 'Freelance/content/reels/code/node_modules/@remotion', process.platform === 'win32' ? 'compositor-win32-x64-msvc/ffmpeg.exe' : 'compositor-darwin-arm64/ffmpeg')
  const mp4 = path.join(out, 'clip.mp4')
  execFileSync(ffmpeg, ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-vf', `scale=1280:${Math.round((1280 * DESK.viewport.height) / DESK.viewport.width / 2) * 2}`, '-r', '30', '-c:v', 'libx264', '-crf', String(cfg.crf ?? 27), '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', mp4], { cwd: path.dirname(ffmpeg) }) // its libraries sit beside it (macOS looks in the working folder)
  console.log('clip', use.length, 'frames,', (use[use.length - 1][1] - use[0][1]).toFixed(1), 's,', Math.round(fs.statSync(mp4).size / 1024), 'KB')
  fs.rmSync(tmp, { recursive: true, force: true })
  await page.context().close()
}

;(async () => {
  const browser = await chromium.launch()
  if (only !== 'clip') { await shoot(browser, DESK, ''); await shoot(browser, PHONE, '-phone') }
  if (only !== 'shots' && cfg.clip) await clip(browser)
  await browser.close()
})().catch(e => { console.error(e.message); process.exit(1) })
