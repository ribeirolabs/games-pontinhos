import type { CSSProperties } from 'react'
import type { PlayerColor } from './game/players.ts'

type CssVars = CSSProperties & Record<`--${string}`, string | number>

/** Exposes a player's palette to the CSS of an element and its children. */
export const colorVars = (color: PlayerColor): CssVars => ({
  '--main': color.main,
  '--tint': color.tint,
  '--ink': color.ink,
  '--on-main': color.onMain,
})

/** Places a dot, line or box on the board grid (see .dot, .edge and .box). */
export const gridVars = (row: number, col: number): CssVars => ({ '--row': row, '--col': col })
