import { useEffect, useRef, useState } from 'react'
import { site } from '../lib/site.js'

const FALLBACK_WORDS = [
  'Artificial Intelligence', 'Robotics', 'Cloud Computing', 'Cybersecurity',
  'Smart Devices', 'Gaming Gear', 'Machine Learning', 'Virtual Reality',
  'Automation', 'Next-Gen Hardware', 'Drones', 'Digital Innovation',
]
const INTERVAL_MS = 5000

function pickRandomWord(words, previous = '') {
  if (words.length < 2) return words[0] || ''
  const choices = words.filter((word) => word !== previous)
  return choices[Math.floor(Math.random() * choices.length)]
}

export default function RotatingWords({ className = '' }) {
  const configured = Array.isArray(site.content.rotatingWords)
    ? site.content.rotatingWords.map((word) => String(word).trim()).filter(Boolean)
    : []
  const words = configured.length ? configured : FALLBACK_WORDS
  const signature = words.join('\u0000')
  const [word, setWord] = useState(() => pickRandomWord(words))
  const previousWord = useRef(word)

  useEffect(() => {
    const first = pickRandomWord(words)
    previousWord.current = first
    setWord(first)
    const interval = window.setInterval(() => {
      const nextWord = pickRandomWord(words, previousWord.current)
      previousWord.current = nextWord
      setWord(nextWord)
    }, INTERVAL_MS)
    return () => window.clearInterval(interval)
  }, [signature])

  return (
    <div className={`hero-display mt-4 min-h-[2.5rem] text-xl text-ink sm:text-2xl ${className}`} aria-live="off">
      <span className="text-muted">Explore </span>
      <span key={word} className="inline-block text-cyan word-in">{word}</span>
    </div>
  )
}
