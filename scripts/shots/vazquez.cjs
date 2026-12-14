// Vazquez's shot list. Order = gallery order; `find` is the text a heading or button starts with, `sel` a CSS selector.
module.exports = {
  url: 'https://alfonsovazquezguzmanescritoryconsultor.com',
  locale: 'es-MX', // the site is Spanish first, and an English browser gets the "Read in English?" hint over the shot
  shots: [
    { name: 'hero', path: '/' },
    // the cards' browser frame is 2560/1240: shot at that shape so the whole hero shows, book included (Gus, Dec 14). Not in the gallery
    { name: 'card', path: '/', size: { width: 1440, height: 698 }, phone: false },
    { name: 'banner', path: '/', find: 'Nuevo libro', offset: 190, phoneOffset: 300 },
    { name: 'book', path: '/libros/agarrando-aire' },
    { name: 'reviews', path: '/libros/agarrando-aire', find: 'Lo que dicen', offset: 130 },
    { name: 'works', path: '/obras-literarias' },
    { name: 'poem', path: '/obras-literarias/un-encuentro-divino' },
    { name: 'reflection', path: '/obras-literarias/un-encuentro-divino', sel: '#reflexion', offset: 610, phoneOffset: 560 }, // low on screen: keeps a reader's health story out of the portfolio,
    { name: 'music', path: '/musica' },
    { name: 'story', path: '/sobre-mi', find: 'Como un reflejo', offset: 110 },
    { name: 'letter', path: '/', find: 'Escríbele al autor', offset: 190, phoneOffset: 90 },
    { name: 'english', path: '/', do: async page => {
      // phones keep ES / EN inside the menu; the toggle is on the desktop header
      await page.getByRole('button', { name: /^EN$/ }).first().click({ timeout: 3000 }).catch(() => {})
    }, phone: false },
  ],
  // the signature moment: the book opens, then one calm scroll down to the new book
  clip: async page => {
    await page.waitForTimeout(4200)
    for (let y = 0; y <= 1000; y += 14) { await page.evaluate(v => window.scrollTo(0, v), y); await page.waitForTimeout(33) }
    await page.waitForTimeout(1200)
  },
}
