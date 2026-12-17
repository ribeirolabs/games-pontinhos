import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  BOXES,
  boxStreak,
  EDGES,
  canDraw,
  gameReducer,
  isGameOver,
  isTurnDone,
  newGame,
  readBoard,
  rollDice,
  type GameAction,
  type GameState,
} from './engine.ts'

const play = (state: GameState, ...actions: GameAction[]) => actions.reduce(gameReducer, state)
const draw = (edge: string): GameAction => ({ type: 'draw', edge })
const roll = (value: number): GameAction => ({ type: 'roll', value })
const pass: GameAction = { type: 'pass' }

test('a 7x7 dot board has 84 lines', () => {
  assert.equal(EDGES.length, 84)
  assert.equal(new Set(EDGES.map((edge) => edge.id)).size, 84)
})

test('no line can be drawn before the dice is rolled', () => {
  const state = newGame(0)
  assert.equal(play(state, draw('h0-0')), state)
})

test('the dice can only be rolled once per turn', () => {
  const state = play(newGame(0), roll(3))
  assert.equal(play(state, roll(6)), state)
})

test('tapping the same line twice counts once', () => {
  const state = play(newGame(0), roll(2), draw('h0-0'), draw('h0-0'))
  assert.equal(state.moves.length, 1)
  assert.equal(state.drawn, 1)
})

test('the turn passes only after every rolled line is drawn', () => {
  const halfway = play(newGame(0), roll(2), draw('h0-0'))
  assert.equal(play(halfway, pass), halfway)
  const next = play(halfway, draw('h0-1'), pass)
  assert.equal(next.current, 1)
  assert.equal(next.dice, null)
})

test('a box belongs to the player who closes it, with no extra turn', () => {
  const state = play(
    newGame(0),
    roll(3), draw('h0-0'), draw('v0-0'), draw('v0-1'), pass,
    roll(1), draw('h1-0'),
  )
  const board = readBoard(state.moves)
  assert.equal(board.boxes.get('0-0'), 1)
  assert.deepEqual(board.scores, [0, 1])
  assert.equal(canDraw(state), false)
})

test('one line can close two boxes', () => {
  const edges = ['h0-0', 'h1-0', 'v0-0', 'h0-1', 'h1-1', 'v0-2']
  const state = play(newGame(0), roll(6), ...edges.map(draw), pass, roll(1), draw('v0-1'))
  assert.deepEqual(readBoard(state.moves).scores, [0, 2])
})

test('the box streak counts boxes closed by one player in a row', () => {
  const setup = ['h0-0', 'h1-0', 'v0-0', 'h0-1', 'h1-1', 'h0-2', 'h1-2', 'v0-3'].map((edge) => ({ edge, player: 0 as const }))
  const by1 = (...edges: string[]) => edges.map((edge) => ({ edge, player: 1 as const }))
  assert.equal(boxStreak(setup), 0)
  assert.equal(boxStreak([...setup, ...by1('v0-1')]), 1)
  assert.equal(boxStreak([...setup, ...by1('v0-1', 'v0-2')]), 3, 'a line closing two boxes adds two')
  assert.equal(boxStreak([...setup, ...by1('v0-1', 'h6-0', 'v0-2')]), 2, 'a line that closes nothing breaks the run')
  assert.equal(boxStreak([...setup, ...by1('v0-1'), { edge: 'v0-2', player: 0 }]), 2, "the other player's boxes do not count")
})

test('random games always finish with every box owned', () => {
  for (let i = 0; i < 200; i++) {
    let state = newGame(i % 2 === 0 ? 0 : 1)
    while (!isGameOver(state)) {
      state = play(state, pass, roll(rollDice()))
      const remaining = EDGES.length - state.moves.length
      assert.equal(state.quota, Math.min(state.dice ?? 0, remaining))
      while (canDraw(state)) {
        state = play(state, draw(EDGES[Math.floor(Math.random() * EDGES.length)]!.id))
      }
      assert.ok(isTurnDone(state))
    }
    const [a, b] = readBoard(state.moves).scores
    assert.equal(a + b, BOXES * BOXES)
    assert.equal(play(state, pass), state)
  }
})
