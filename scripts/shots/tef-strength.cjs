// TEF Strength's shot list. Order = gallery order; `find` is the text a heading or button starts with, `sel` a CSS selector.
module.exports = {
  url: 'https://tefstrength.com',
  locale: 'en-US',
  desk: { width: 1440, height: 810 }, // 16:9: at 16:10 the Just in card covers the end of the hero's headline
  shots: [
    { name: 'hero', path: '/' },
    // the cards' browser frame is 2560/1240: shot at that shape so the whole hero shows. Not in the gallery
    { name: 'card', path: '/', size: { width: 1440, height: 698 }, phone: false },
    // the held section: scroll a little past its start so the first machine is lit and the rest of the list shows
    { name: 'machines', path: '/', find: 'The machines', offset: 60, phoneOffset: 80, do: async (page, phone) => {
      if (!phone) { for (let i = 0; i < 12; i++) { await page.evaluate(() => scrollBy(0, 40)); await page.waitForTimeout(60) } await page.waitForTimeout(1200) }
    } },
    { name: 'quality', path: '/', find: 'Quality', offset: 240, phoneOffset: 150 },
    { name: 'pass', path: '/day-pass' },
    { name: 'plans', path: '/memberships' },
    { name: 'brands', path: '/equipment' },
    { name: 'gymleco', path: '/equipment/gymleco' },
    { name: 'floor', path: '/the-floor' },
    { name: 'facility', path: '/the-facility' },
    { name: 'reviews', path: '/', find: '4.9', offset: 110, phoneOffset: 20 },
    { name: 'about', path: '/about' },
    { name: 'faq', path: '/faq', find: 'Every question', offset: 60, phoneOffset: 80 },
  ],
  // the signature moment: the hero, then the machines changing one by one while the section holds still
  crf: 30, clipFrom: 2, // the hero's entrance starts on black
  clip: async page => {
    await page.waitForTimeout(3000)
    const top = await page.evaluate(() => [...document.querySelectorAll('h2')].find(h => h.textContent.startsWith('The machines')).getBoundingClientRect().top)
    const to = async (y, ms) => { const a = await page.evaluate(() => scrollY), n = Math.round(ms / 33), t0 = Date.now(); for (let i = 1; i <= n; i++) { await page.evaluate(v => window.scrollTo(0, v), a + ((y - a) * i) / n); await page.waitForTimeout(Math.max(0, t0 + i * 33 - Date.now())) } }
    await to(top, 1300)
    await to(top + 1180, 5000)
    await page.waitForTimeout(500)
  },
}
