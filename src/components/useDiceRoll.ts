import { useEffect, useState } from 'react'
import { rollDice } from '../game/engine.ts'
import { playSound } from '../sound.ts'

const SHAKES = 7
const SHAKE_MS = 90

/**
 * Shakes the dice before showing a new roll, whoever rolled it. The game already
 * has the number by then: `rolling` says to keep it hidden a little longer.
 */
export function useDiceRoll(dice: number | null) {
  const [seen, setSeen] = useState(dice)
  const [face, setFace] = useState(6)
  const [shake, setShake] = useState(0)
  const [rolls, setRolls] = useState(0)
  const rolling = shake > 0

  if (dice !== seen) {
    setSeen(dice)
    if (dice === null) setShake(0)
    else if (seen === null) {
      setRolls(rolls + 1)
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) setShake(1)
    }
  }

  useEffect(() => {
    if (rolls > 0) playSound('dice')
  }, [rolls])

  useEffect(() => {
    if (shake === 0) return
    const timer = setTimeout(() => {
      if (shake < SHAKES) setFace(rollDice())
      setShake(shake < SHAKES ? shake + 1 : 0)
    }, SHAKE_MS)
    return () => clearTimeout(timer)
  }, [shake])

  return { face, shake, rolling }
}
