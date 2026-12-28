import type { Game } from '@ribeirolabs/multiplayer'
import {
  gameReducer,
  isGameOver,
  isTurnDone,
  newGame,
  otherPlayer,
  rollDice,
  type GameState,
  type PlayerIndex,
} from '../game/engine.ts'
import { COLORS, type ColorName } from '../game/players.ts'
import { FINISH_MS, PASS_MS } from '../game/timing.ts'
import { isPackedDrawing } from './packedDrawing.ts'

/** Someone in the room. Their place in the list is their player index. */
export interface Person {
  id: string
  /** Packed initial (see packedDrawing.ts), or '' until their device sends it. */
  drawing: string
  color: ColorName
  /** Left the match, or lost the signal for a minute. They can still come back. */
  away: boolean
}

export interface RoomState {
  phase: 'lobby' | 'playing' | 'over'
  people: readonly Person[]
  starter: PlayerIndex
  game: GameState
  /** Server time when the finished turn passes, or the finished game shows its podium. */
  endsAt: number | null
}

export type RoomAction =
  | { type: 'enter'; drawing: string; color: ColorName }
  | { type: 'roll' }
  | { type: 'draw'; edge: string }
  | { type: 'again' }

const start = (state: RoomState, starter: PlayerIndex): RoomState => ({
  ...state,
  phase: 'playing',
  starter,
  game: newGame(starter),
  endsAt: null,
})

/** The online match, run by the server. The rules themselves are the shared ones in engine.ts. */
export const room: Game<RoomState, RoomAction, RoomState> = {
  // Raise it when RoomState or RoomAction changes.
  version: 1,
  maxSeats: 2,

  create: () => ({ phase: 'lobby', people: [], starter: 0, game: newGame(0), endsAt: null }),
  inLobby: (state) => state.phase === 'lobby',
  players: (state) => state.people.map(({ id, away }) => ({ id, away })),

  readAction(raw) {
    if (typeof raw !== 'object' || raw === null) return null
    const { type, drawing, color: name, edge } = raw as Record<string, unknown>
    switch (type) {
      case 'roll':
      case 'again':
        return { type }
      case 'draw':
        return typeof edge === 'string' ? { type, edge } : null
      case 'enter': {
        const color = COLORS.find((option) => option.name === name)
        return color && isPackedDrawing(drawing) ? { type, drawing, color: color.name } : null
      }
      default:
        return null
    }
  },

  act(state, action, from, env) {
    const index = state.people.findIndex((person) => person.id === from.id)
    const myTurn = state.phase === 'playing' && state.game.current === index
    switch (action.type) {
      case 'enter': {
        if (state.phase !== 'lobby' || index < 0) return state
        const taken = state.people.filter((person) => person.id !== from.id && person.drawing).map((person) => person.color)
        const color = taken.includes(action.color)
          ? COLORS.find((option) => !taken.includes(option.name))!.name
          : action.color
        const people = state.people.map((person) =>
          person.id === from.id ? { ...person, drawing: action.drawing, color } : person,
        )
        const next = { ...state, people }
        // Two drawings: everyone is here, so nobody has to press anything else.
        return people.length === 2 && people.every((person) => person.drawing) ? start(next, 0) : next
      }
      case 'roll':
      case 'draw': {
        // The match is paused until everyone is back.
        if (!myTurn || state.people.some((person) => person.away)) return state
        const game = gameReducer(
          state.game,
          action.type === 'roll' ? { type: 'roll', value: rollDice(env.random) } : action,
        )
        if (game === state.game) return state
        const pause = isGameOver(game) ? FINISH_MS : PASS_MS
        return { ...state, game, endsAt: isTurnDone(game) ? env.now + pause : null }
      }
      case 'again':
        if (state.phase !== 'over' || index < 0 || state.people.some((person) => person.away)) return state
        return start(state, otherPlayer(state.starter))
    }
  },

  seat(state, event) {
    const { id } = event
    switch (event.type) {
      case 'joined':
        if (state.phase !== 'lobby') return { refused: 'playing' }
        return { ...state, people: [...state.people, { id, drawing: '', color: COLORS[0]!.name, away: false }] }
      // The match waits for whoever is away: see 'roll' and 'draw'.
      case 'away':
      case 'back':
        return {
          ...state,
          people: state.people.map((person) => (person.id === id ? { ...person, away: event.type === 'away' } : person)),
        }
      case 'removed':
        if (state.phase !== 'lobby') return { refused: 'playing' }
        return { ...state, people: state.people.filter((person) => person.id !== id) }
      case 'left':
        return { ...state, people: state.people.filter((person) => person.id !== id) }
    }
  },

  wakeAt: (state) => state.endsAt,
  wake: (state) =>
    isGameOver(state.game)
      ? { ...state, phase: 'over', endsAt: null }
      : { ...state, game: gameReducer(state.game, { type: 'pass' }), endsAt: null },

  // Dots and boxes has no secrets.
  view: (state) => state,
}
