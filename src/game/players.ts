export type ColorName = 'azul' | 'laranja' | 'verde' | 'rosa' | 'roxo' | 'amarelo'

export interface PlayerColor {
  name: ColorName
  /** Lines and solid fills. */
  main: string
  /** Page background and closed boxes. */
  tint: string
  /** Text on white or on the tint. */
  ink: string
  /** Text on the main color. */
  onMain: string
}

export interface Player {
  /** The player's initial, drawn by hand: a PNG data URL, or '' while nothing is drawn. */
  drawing: string
  color: PlayerColor
}

export type Players = readonly [Player, Player]

export const BLUE: PlayerColor = { name: 'azul', main: '#2457d6', tint: '#dfe8ff', ink: '#1b429f', onMain: '#ffffff' }
export const ORANGE: PlayerColor = { name: 'laranja', main: '#e86a10', tint: '#ffe7d3', ink: '#9a4205', onMain: '#ffffff' }

export const COLORS: readonly PlayerColor[] = [
  BLUE,
  ORANGE,
  { name: 'verde', main: '#178a5b', tint: '#d6f2e4', ink: '#0e6140', onMain: '#ffffff' },
  { name: 'rosa', main: '#db3a86', tint: '#ffe0ee', ink: '#9c1f5a', onMain: '#ffffff' },
  { name: 'roxo', main: '#7a3fc7', tint: '#ece1fb', ink: '#582a96', onMain: '#ffffff' },
  { name: 'amarelo', main: '#f2b705', tint: '#fff3c9', ink: '#6b4e00', onMain: '#3a2a00' },
]

export const INITIAL_PLAYERS: Players = [
  { drawing: '', color: BLUE },
  { drawing: '', color: ORANGE },
]
