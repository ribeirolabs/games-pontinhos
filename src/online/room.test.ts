import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createRoom, step, wakeAt, type Room, type RoomEnv } from '@ribeirolabs/multiplayer'
import { EDGES } from '../game/engine.ts'
import { pack, SIDE, unpack } from './packedDrawing.ts'
import { room as game, type RoomAction, type RoomState } from './room.ts'

const drawing = pack(new Uint8ClampedArray(SIDE * SIDE).fill(255))

/** A room played through the library's own steps, as the server does. */
function table() {
  let tokens = 0
  const env: RoomEnv = { now: 0, random: () => 0.5, newToken: () => `t${++tokens}` }
  let current: Room<RoomState> = createRoom(game, env)
  const run = (event: Parameters<typeof step>[2]) => {
    const result = step(game, current, event, env)
    assert.ok(result.room)
    current = result.room as Room<RoomState>
    return result.reply
  }
  const post = (seat: string | null, message: object) => run({ type: 'message', seat, text: JSON.stringify(message) })
  const act = (seat: string, action: RoomAction) => post(seat, { type: 'action', action })
  return {
    act,
    post,
    drop: (seat: string) => run({ type: 'drop', seat }),
    join: (token: string | null = null) => post(null, { type: 'hello', version: current.v, token, name: 'Jogador' }),
    /** Moves the clock to the next thing the server waits for. */
    wait() {
      env.now = wakeAt(game, current)!
      run({ type: 'wake' })
    },
    get state() {
      return current.state
    },
  }
}

function playing() {
  const t = table()
  t.join()
  t.join()
  t.act('1', { type: 'enter', drawing, color: 'azul' })
  t.act('2', { type: 'enter', drawing, color: 'rosa' })
  return t
}

test('the match starts by itself when both drawings are in', () => {
  const t = table()
  t.join()
  t.act('1', { type: 'enter', drawing, color: 'azul' })
  t.join()
  assert.equal(t.state.phase, 'lobby')
  t.act('2', { type: 'enter', drawing, color: 'rosa' })
  assert.equal(t.state.phase, 'playing')
  assert.deepEqual(t.state.people.map((person) => person.color), ['azul', 'rosa'])
})

test('two players never get the same color', () => {
  const t = table()
  t.join()
  t.join()
  t.act('1', { type: 'enter', drawing, color: 'azul' })
  t.act('2', { type: 'enter', drawing, color: 'azul' })
  assert.deepEqual(t.state.people.map((person) => person.color), ['azul', 'laranja'])
})

test('a third device is told the room is full', () => {
  assert.deepEqual(playing().join(), { type: 'error', code: 'full' })
})

test('only the player whose turn it is can roll and draw, and the server picks the number', () => {
  const t = playing()
  t.act('2', { type: 'roll' })
  assert.equal(t.state.game.dice, null)
  t.act('1', { type: 'roll' })
  assert.equal(t.state.game.dice, 4)
  t.act('2', { type: 'draw', edge: 'h0-0' })
  assert.equal(t.state.game.moves.length, 0)
})

test('the turn passes by itself after the last line', () => {
  const t = playing()
  t.act('1', { type: 'roll' })
  for (const edge of EDGES.slice(0, 4)) t.act('1', { type: 'draw', edge: edge.id })
  assert.equal(t.state.game.current, 0)
  t.wait()
  assert.equal(t.state.game.current, 1)
  assert.equal(t.state.endsAt, null)
})

test('a whole match reaches the podium, and the rematch starts with the other player', () => {
  const t = playing()
  while (t.state.phase === 'playing') {
    const seat = String(t.state.game.current + 1)
    t.act(seat, { type: 'roll' })
    const free = EDGES.filter((edge) => !t.state.game.moves.some((move) => move.edge === edge.id))
    for (const edge of free.slice(0, t.state.game.quota)) t.act(seat, { type: 'draw', edge: edge.id })
    t.wait()
  }
  assert.equal(t.state.phase, 'over')
  assert.equal(t.state.game.moves.length, EDGES.length)
  t.act('2', { type: 'again' })
  assert.equal(t.state.phase, 'playing')
  assert.equal(t.state.game.current, 1)
  assert.equal(t.state.game.moves.length, 0)
})

test('someone who loses the signal comes back to the same match', () => {
  const t = playing()
  t.act('1', { type: 'roll' })
  t.act('1', { type: 'draw', edge: 'h0-0' })
  t.drop('1')
  t.wait()
  assert.equal(t.state.people[0]!.away, true)
  t.join('t1')
  assert.equal(t.state.people[0]!.away, false)
  assert.equal(t.state.game.moves.length, 1)
  t.act('1', { type: 'draw', edge: 'h0-1' })
  assert.equal(t.state.game.moves.length, 2)
})

test('nobody can play while the other player is away', () => {
  const t = playing()
  t.act('1', { type: 'roll' })
  t.drop('2')
  t.wait()
  assert.equal(t.state.people[1]!.away, true)
  t.act('1', { type: 'draw', edge: 'h0-0' })
  assert.equal(t.state.game.moves.length, 0)
  t.join('t2')
  t.act('1', { type: 'draw', edge: 'h0-0' })
  assert.equal(t.state.game.moves.length, 1)
})

test('nobody can be put out of a running match', () => {
  const t = playing()
  assert.deepEqual(t.post('1', { type: 'remove', seat: '2' }), { type: 'refused', reason: 'playing' })
  assert.equal(t.state.people.length, 2)
})

test('anything malformed is refused', () => {
  for (const raw of [null, 'roll', {}, { type: 'pass' }, { type: 'draw' }, { type: 'enter', drawing, color: 'x' }, { type: 'enter', drawing: 'data:', color: 'azul' }]) {
    assert.equal(game.readAction(raw), null)
  }
  assert.deepEqual(game.readAction({ type: 'roll', value: 6 }), { type: 'roll' })
})

test('a drawing survives being packed, and fits in one message', () => {
  const alphas = Uint8ClampedArray.from({ length: SIDE * SIDE }, (_, i) => (i % 4) * 85)
  assert.deepEqual(unpack(pack(alphas)), alphas)
  const message = { type: 'action', action: { type: 'enter', drawing, color: 'laranja' } }
  assert.ok(JSON.stringify(message).length <= 2000)
})
