import { COLORS, INITIAL_PLAYERS, type Player, type Players } from './players.ts'

const KEY = 'pontinhos:players'
const ONLINE_KEY = 'pontinhos:online'
const PNG = /^data:image\/png;base64,[A-Za-z0-9+/=]+$/

export const serializePlayers = (players: Players) =>
  JSON.stringify(players.map(({ drawing, color }) => ({ drawing, color: color.name })))

/** Anything missing or malformed falls back to the default players. */
export function parsePlayers(text: string | null): Players {
  try {
    const saved: unknown = JSON.parse(text ?? 'null')
    if (!Array.isArray(saved)) return INITIAL_PLAYERS
    const [first, second] = [parsePlayer(saved[0]), parsePlayer(saved[1])]
    if (!first || !second || first.color === second.color) return INITIAL_PLAYERS
    return [first, second]
  } catch {
    return INITIAL_PLAYERS
  }
}

function parsePlayer(value: unknown): Player | undefined {
  const { drawing, color: name } = (value ?? {}) as { drawing?: unknown; color?: unknown }
  const color = COLORS.find((option) => option.name === name)
  if (!color || typeof drawing !== 'string') return undefined
  return { drawing: PNG.test(drawing) ? drawing : '', color }
}

// Storage can be blocked or full. The game still works, it just won't remember the players.
export function loadPlayers(): Players {
  try {
    return parsePlayers(localStorage.getItem(KEY))
  } catch {
    return INITIAL_PLAYERS
  }
}

export function savePlayers(players: Players) {
  try {
    localStorage.setItem(KEY, serializePlayers(players))
  } catch {
    // See above.
  }
}

/** Who this device plays as online. Until it is saved, the first player of the shared tablet. */
export function loadOnlinePlayer(): Player {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(ONLINE_KEY) ?? 'null')
    return parsePlayer(saved) ?? loadPlayers()[0]
  } catch {
    return loadPlayers()[0]
  }
}

export function saveOnlinePlayer({ drawing, color }: Player) {
  try {
    localStorage.setItem(ONLINE_KEY, JSON.stringify({ drawing, color: color.name }))
  } catch {
    // See above.
  }
}
