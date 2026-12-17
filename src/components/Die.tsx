import { useEffect, useState } from 'react'
import { rollDie } from '../game/engine.ts'
import { playSound } from '../sound.ts'

const PIPS: Record<number, readonly number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
}

const SHAKES = 7
const SHAKE_MS = 90

interface DieProps {
  /** The rolled face, or null while the die is waiting for a tap. */
  value: number | null
  onRoll: (value: number) => void
}

export function Die({ value, onRoll }: DieProps) {
  const [face, setFace] = useState(6)
  const [shake, setShake] = useState(0)
  const rolling = shake > 0

  useEffect(() => {
    if (!rolling) return
    const timer = setTimeout(() => {
      if (shake < SHAKES) {
        setFace(rollDie())
        setShake(shake + 1)
      } else {
        setShake(0)
        onRoll(rollDie())
      }
    }, SHAKE_MS)
    return () => clearTimeout(timer)
  }, [rolling, shake, onRoll])

  const handleClick = () => {
    playSound('dice')
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) onRoll(rollDie())
    else setShake(1)
  }

  const tilt = rolling ? (shake % 2 ? ' is-tilted-right' : ' is-tilted-left') : ''
  const pips = PIPS[value ?? face] ?? []

  return (
    <button
      type="button"
      className={`die${value === null && !rolling ? ' is-waiting' : ''}${tilt}`}
      aria-label={value === null ? 'Jogar o dado' : `Dado: ${value}`}
      data-sound="own"
      disabled={value !== null || rolling}
      onClick={handleClick}
    >
      {Array.from({ length: 9 }, (_, i) => (
        <span key={i} className={pips.includes(i) ? 'pip is-on' : 'pip'} />
      ))}
    </button>
  )
}
