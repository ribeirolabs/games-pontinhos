import { useState } from 'react'
import { getSquareVariant, playSound, setSquareVariant, SQUARE_VARIANTS, type SquareVariant } from '../sound.ts'

/** Picks which file plays when a square is filled. Shown only with ?admin in the URL. */
export function AdminSounds() {
  const [current, setCurrent] = useState(getSquareVariant)

  const choose = (variant: SquareVariant) => {
    setSquareVariant(variant)
    setCurrent(variant)
    playSound('square')
  }

  return (
    <div className="admin-sounds" role="group" aria-label="Som do quadrado">
      <span>Quadrado</span>
      {SQUARE_VARIANTS.map((variant, i) => (
        <button
          key={variant}
          type="button"
          data-sound="own"
          aria-pressed={variant === current}
          onClick={() => choose(variant)}
        >
          {i + 1}
        </button>
      ))}
    </div>
  )
}
