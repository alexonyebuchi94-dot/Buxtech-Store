import { useEffect, useRef, useState } from 'react'

const WORDS = [
  'Artificial Intelligence',
  'Robotics',
  'Cloud Computing',
  'Cybersecurity',
  'Smart Devices',
  'Gaming Gear',
  'Machine Learning',
  'Virtual Reality',
  'Automation',
  'Next-Gen Hardware',
  'Drones',
  'Digital Innovation',
]

const INTERVAL_MS = 5000

function pickRandomWord(previous) {
  if (WORDS.length < 2) return WORDS[0]
  const choices = WORDS.filter((word) => word !== previous)
  return choices[Math.floor(Math.random() * choices.length)]
}

export default function RotatingWords({ className = '' }) {
  const [word, setWord] = useState(() => pickRandomWord())
  const previousWord = useRef(word)

  useEffect(() => {
    const interval = window.setInterval(() => {
      const nextWord = pickRandomWord(previousWord.current)
      previousWord.current = nextWord
      setWord(nextWord)
    }, INTERVAL_MS)

    return () => window.clearInterval(interval)
  }, [])

  return (
    <div className={`hero-display mt-4 min-h-[2.5rem] text-xl text-ink sm:text-2xl ${className}`} aria-live="off">
      <span className="text-muted">Explore </span>
      <span key={word} className="inline-block text-cyan word-in">{word}</span>
    </div>
  )
}
