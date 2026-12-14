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
      hint: 'Try where the Google review goes.', intro: 'Alfonso’s Google review, in a few spots. The stars chip turns on by itself on the live site from 5 reviews.',
      groups: [
        { key: 'rvhome', section: 'Home', label: 'His quote', options: [['feat', 'Under his slide in Featured work'], ['band', 'A review section after Featured work'], ['cta', 'By the closing form'], ['none', 'Nowhere on home']] },
        { key: 'rvchip', label: 'Google stars chip in the hero', options: [['off', 'Off until 5 reviews'], ['on', 'On (shows 5.0, 2 reviews today)']] },
        { key: 'rvcase', section: 'Case study', label: 'His review', options: [['card', 'Full review under the clip'], ['end', 'Full review before the closing button'], ['top', 'Short quote under the buttons'], ['none', 'None']] },
      ],
    })
    document.body.append(s)
  }, [])
  return null
}
