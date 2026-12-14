'use client'
// preview only: Gus's options bar (design-rounds skill) switches the review spots. Never ships to the live site
import { useEffect } from 'react'

type Bar = (cfg: object) => unknown
let started = false // dev runs effects twice; one bar only
export default function ReviewPicker() {
  useEffect(() => {
    if (started) return
    started = true
    const s = document.createElement('script')
    s.src = '/dev/gus-options-bar.js'
    s.onload = () => (window as unknown as { GusBar: Bar }).GusBar({
      title: 'arriagagustavoo', label: 'Client reviews', logo: '/dev/gus-logo.svg', store: 'portfolio-reviews',
      hint: 'Try the review section and the estimate link.', intro: 'Already set (your Dec 14 picks): his quote under his slide, the stars chip in the hero, and on the case study his review in the hero on desktop and under the clip on phones.',
      groups: [
        { key: 'rvspot', section: 'Home review section', label: 'Where', options: [['hero', 'Right after the hero'], ['steps', 'After Design, Build, Ship'], ['feat', 'After Featured work'], ['off', 'None']] },
        { key: 'rvlook', label: 'Size', options: [['strip', 'Slim row: stars and one line of his'], ['section', 'Full section (the big one)']] },
        { key: 'rvclose', section: 'Closing section', label: 'Review', options: [['chip', 'Stars above “Let’s build.”'], ['side', 'Stars above, his quote at the side (wide screens)'], ['off', 'None']] },
        { key: 'est', section: 'Everywhere', label: '“Get my free estimate” next to another button', options: [['link', 'Quiet text link'], ['btn', 'Gray button (now)']] },
      ],
    })
    document.body.append(s)
  }, [])
  return null
}
