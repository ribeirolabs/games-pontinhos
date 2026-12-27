const PIPS: Record<number, readonly number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
}

interface DiceProps {
  /** The rolled face, or null before it is known. */
  value: number | null
  /** What to show while there is no value. */
  face: number
  /** Counts the shakes of a roll in progress; 0 when the dice is still. */
  shake: number
  /** Whether the player on this device may roll it now. */
  canRoll: boolean
  onRoll: () => void
}

export function Dice({ value, face, shake, canRoll, onRoll }: DiceProps) {
  const tilt = shake > 0 ? (shake % 2 ? ' is-tilted-right' : ' is-tilted-left') : ''
  const pips = PIPS[value ?? face] ?? []

  return (
    <button
      type="button"
      className={`dice${canRoll ? ' is-waiting' : ''}${tilt}`}
      aria-label={value === null ? 'Jogar o dado' : `Dado: ${value}`}
      aria-keyshortcuts="Space"
      data-sound="own"
      disabled={!canRoll}
      onClick={onRoll}
    >
      {Array.from({ length: 9 }, (_, i) => (
        <span key={i} className={pips.includes(i) ? 'pip is-on' : 'pip'} />
      ))}
    </button>
  )
}
