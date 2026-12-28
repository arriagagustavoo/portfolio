// TEF's site editor, shot on a throwaway local copy with made-up accounts and changes. Never the live editor.
// Setup (tef-site repo, in a scratch clone): `supabase start`, scripts/look-seed.mjs from branch chore/look-seed, EDITOR_EXAMPLE_STATS=on,
// `next build && next start -p 3460`, sign in as owner@look.test and save the browser state; then EDITOR_STATE=<that file> node scripts/client-shots.cjs tef-editor shots
const frame = page => page.frames().find(f => f.url().includes('/view'))
module.exports = {
  url: process.env.EDITOR_URL ?? 'http://edit.localhost:3460',
  state: process.env.EDITOR_STATE,
  locale: 'en-US',
  settle: 4500,
  shots: [
    { name: 'edit', path: '/site/day-pass', do: async page => { await frame(page).locator('h1').click() } },
    { name: 'card', path: '/site/day-pass', size: { width: 1440, height: 698 }, phone: false, do: async page => { await frame(page).locator('h1').click() } },
    { name: 'home', path: '/' },
    { name: 'phone', path: '/site/day-pass', phone: false, do: async page => { await page.getByRole('button', { name: 'Phone' }).first().click(); await page.waitForTimeout(2500) } },
    { name: 'facts', path: '/facts', do: async page => { await page.getByText('Day pass', { exact: true }).first().click(); await page.waitForTimeout(2500) } },
    { name: 'publish', path: '/changes', do: async page => { await page.getByRole('button', { name: 'Publish' }).first().click() } },
    { name: 'changes', path: '/changes' },
    { name: 'machines', path: '/machines' },
    { name: 'photos', path: '/photos' },
    { name: 'hours', path: '/hours' },
    { name: 'merch', path: '/merch' },
  ],
}
