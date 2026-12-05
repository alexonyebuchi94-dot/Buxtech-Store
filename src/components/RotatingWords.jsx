import { useEffect, useRef, useState } from 'react'
import { site } from '../lib/site.js'

const INTERVAL_MS = 5000

// Picks a random tech word every 5 seconds (never the same word twice in a row).
// The word list is editable in the admin under Website Content.
export default function RotatingWords({ className = '' }) {
  const WORDS = site.content.rotatingWords?.length ? site.content.rotatingWords : ['Faster.']
  const pick = (not) => {
    if (WORDS.length < 2) return WORDS[0]
    let w
    do { w = WORDS[Math.floor(Math.random() * WORDS.length)] } while (w === not)
    return w
  }
  const [word, setWord] = useState(() => pick())
  const last = useRef(word)
  useEffect(() => {
    const t = setInterval(() => {
      const next = pick(last.current)
      last.current = next
      setWord(next)
    }, INTERVAL_MS)
    return () => clearInterval(t)
  }, [])
  return (
    <div className={`font-display text-2xl sm:text-3xl text-ink min-h-[2.5rem] ${className}`} aria-live="off">
      <span className="text-muted">Tech, </span>
      <span key={word} className="inline-block text-cyan word-in">{word}</span>
    </div>
  )
}
