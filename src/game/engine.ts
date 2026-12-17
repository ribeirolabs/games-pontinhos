export type PlayerIndex = 0 | 1
export type Orientation = 'h' | 'v'

/** A line between two neighbouring dots, starting at dot (row, col). */
export interface Edge {
  id: string
  orientation: Orientation
  row: number
  col: number
}

export interface Move {
  edge: string
  player: PlayerIndex
}

export interface GameState {
  moves: readonly Move[]
  current: PlayerIndex
  /** Face shown by the dice, or null while the current player still has to roll. */
  dice: number | null
  /** Lines the current player has to draw this turn. */
  quota: number
  /** Lines already drawn this turn. */
  drawn: number
}

export type GameAction =
  | { type: 'roll'; value: number }
  | { type: 'draw'; edge: string }
  | { type: 'pass' }

/** The board has DOTS x DOTS dots. */
export const DOTS = 7
export const BOXES = DOTS - 1

const edgeId = (orientation: Orientation, row: number, col: number) => `${orientation}${row}-${col}`
export const boxId = (row: number, col: number) => `${row}-${col}`

export const EDGES: readonly Edge[] = (['h', 'v'] as const).flatMap((orientation) => {
  const rows = orientation === 'h' ? DOTS : BOXES
  const cols = orientation === 'h' ? BOXES : DOTS
  return Array.from({ length: rows * cols }, (_, i) => {
    const row = Math.floor(i / cols)
    const col = i % cols
    return { id: edgeId(orientation, row, col), orientation, row, col }
  })
})

const EDGE_IDS = new Set(EDGES.map((edge) => edge.id))

const boxEdges = (row: number, col: number) => [
  edgeId('h', row, col),
  edgeId('h', row + 1, col),
  edgeId('v', row, col),
  edgeId('v', row, col + 1),
]

export function newGame(starter: PlayerIndex): GameState {
  return { moves: [], current: starter, dice: null, quota: 0, drawn: 0 }
}

export const otherPlayer = (player: PlayerIndex): PlayerIndex => (player === 0 ? 1 : 0)
export const isGameOver = (state: GameState) => state.moves.length === EDGES.length
export const isTurnDone = (state: GameState) => state.dice !== null && state.drawn === state.quota
export const canDraw = (state: GameState) => state.drawn < state.quota

/** Invalid actions return the same state, so a stray double tap is harmless. */
export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'roll': {
      if (state.dice !== null || isGameOver(state)) return state
      const remaining = EDGES.length - state.moves.length
      return { ...state, dice: action.value, quota: Math.min(action.value, remaining), drawn: 0 }
    }
    case 'draw': {
      const taken = state.moves.some((move) => move.edge === action.edge)
      if (!canDraw(state) || taken || !EDGE_IDS.has(action.edge)) return state
      return {
        ...state,
        moves: [...state.moves, { edge: action.edge, player: state.current }],
        drawn: state.drawn + 1,
      }
    }
    case 'pass':
      if (!isTurnDone(state) || isGameOver(state)) return state
      return { ...state, current: otherPlayer(state.current), dice: null, quota: 0, drawn: 0 }
  }
}

export interface Board {
  edges: ReadonlyMap<string, PlayerIndex>
  boxes: ReadonlyMap<string, PlayerIndex>
  scores: readonly [number, number]
}

/** A box belongs to whoever drew the last of its four lines. */
export function readBoard(moves: readonly Move[]): Board {
  const order = new Map(moves.map((move, i) => [move.edge, i]))
  const boxes = new Map<string, PlayerIndex>()
  const scores: [number, number] = [0, 0]
  for (let row = 0; row < BOXES; row++) {
    for (let col = 0; col < BOXES; col++) {
      const last = Math.max(...boxEdges(row, col).map((id) => order.get(id) ?? Infinity))
      const owner = moves[last]?.player
      if (owner === undefined) continue
      boxes.set(boxId(row, col), owner)
      scores[owner]++
    }
  }
  return { edges: new Map(moves.map((move) => [move.edge, move.player])), boxes, scores }
}

const boxCount = (moves: readonly Move[]) => readBoard(moves).boxes.size

/**
 * Boxes closed by the last player's unbroken run of box-closing lines, counting from the last line.
 * A line that closes nothing, or a line by the other player, ends the run.
 */
export function boxStreak(moves: readonly Move[]): number {
  const player = moves.at(-1)?.player
  let streak = 0
  for (let i = moves.length; i > 0 && moves[i - 1]?.player === player; i--) {
    const closed = boxCount(moves.slice(0, i)) - boxCount(moves.slice(0, i - 1))
    if (!closed) break
    streak += closed
  }
  return streak
}

export const rollDice = () => 1 + Math.floor(Math.random() * 6)
