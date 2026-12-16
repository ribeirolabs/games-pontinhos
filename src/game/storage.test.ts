import assert from 'node:assert/strict'
import { test } from 'node:test'
import { COLORS, INITIAL_PLAYERS, type Players } from './players.ts'
import { parsePlayers, serializePlayers } from './storage.ts'

const PNG = 'data:image/png;base64,iVBORw0KGgo='

test('saved players come back with their drawings and colors', () => {
  const players: Players = [
    { drawing: PNG, color: COLORS[3]! },
    { drawing: '', color: COLORS[0]! },
  ]
  assert.deepEqual(parsePlayers(serializePlayers(players)), players)
})

test('missing or broken data falls back to the default players', () => {
  const sameColor = JSON.stringify([{ drawing: PNG, color: 'azul' }, { drawing: PNG, color: 'azul' }])
  for (const text of [null, '', '{', '{}', '[]', '[null,null]', sameColor]) {
    assert.equal(parsePlayers(text), INITIAL_PLAYERS)
  }
})

test('a drawing that is not a PNG is dropped', () => {
  const text = JSON.stringify([
    { drawing: 'https://example.com/a.png', color: 'azul' },
    { drawing: PNG, color: 'rosa' },
  ])
  assert.deepEqual(parsePlayers(text).map((player) => player.drawing), ['', PNG])
})
