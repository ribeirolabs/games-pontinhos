import { COLORS, type PlayerColor } from '../game/players.ts'

interface SwatchesProps {
  color: PlayerColor
  /** The other player's color, which can't be picked. */
  taken?: PlayerColor
  onPick: (color: PlayerColor) => void
}

export function Swatches({ color: picked, taken, onPick }: SwatchesProps) {
  return (
    <div className="swatches">
      {COLORS.filter((color) => color !== taken).map((color) => (
        <button
          key={color.name}
          type="button"
          className="swatch"
          style={{ background: color.main }}
          aria-label={color.name}
          aria-pressed={color === picked}
          onClick={() => onPick(color)}
        />
      ))}
    </div>
  )
}
