import { useEffect, useState } from 'react'
import { rollDice } from '../game/engine.ts'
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

interface DiceProps {
  /** The rolled face, or null while the dice is waiting for a tap. */
  value: number | null
  onRoll: (value: number) => void
}

export function Dice({ value, onRoll }: DiceProps) {
  const [face, setFace] = useState(6)
  const [shake, setShake] = useState(0)
  const rolling = shake > 0

  useEffect(() => {
    if (!rolling) return
    const timer = setTimeout(() => {
      if (shake < SHAKES) {
        setFace(rollDice())
        setShake(shake + 1)
      } else {
        setShake(0)
        onRoll(rollDice())
      }
    }, SHAKE_MS)
    return () => clearTimeout(timer)
  }, [rolling, shake, onRoll])

  const handleClick = () => {
    playSound('dice')
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) onRoll(rollDice())
    else setShake(1)
  }

  const tilt = rolling ? (shake % 2 ? ' is-tilted-right' : ' is-tilted-left') : ''
  const pips = PIPS[value ?? face] ?? []

  return (
    <button
      type="button"
      className={`dice${value === null && !rolling ? ' is-waiting' : ''}${tilt}`}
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
