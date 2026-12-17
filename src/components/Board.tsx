import { BOXES, DOTS, EDGES, boxId, type Board as BoardData } from '../game/engine.ts'
import type { Players } from '../game/players.ts'
import { colorVars, gridVars } from '../style.ts'
import { Initial } from './Initial.tsx'

const cells = (size: number) =>
  Array.from({ length: size * size }, (_, i) => ({ row: Math.floor(i / size), col: i % size }))

const BOX_CELLS = cells(BOXES)
const DOT_CELLS = cells(DOTS)

interface BoardProps {
  board: BoardData
  players: Players
  active: boolean
  onDraw: (edge: string) => void
}

export function Board({ board, players, active, onDraw }: BoardProps) {
  return (
    <div className={`board${active ? ' is-active' : ''}`}>
      <div className="board-grid">
        {BOX_CELLS.map(({ row, col }) => {
          const owner = board.boxes.get(boxId(row, col))
          if (owner === undefined) return null
          const { drawing, color } = players[owner]
          return (
            <span key={boxId(row, col)} className="box" style={{ ...gridVars(row, col), ...colorVars(color) }}>
              <Initial drawing={drawing} />
            </span>
          )
        })}
        {EDGES.map(({ id, orientation, row, col }) => {
          const owner = board.edges.get(id)
          const drawn = owner !== undefined
          const label = `Linha ${orientation === 'h' ? 'horizontal' : 'vertical'}, ${row + 1}, ${col + 1}`
          return (
            <button
              key={id}
              type="button"
              className={`edge edge-${orientation}${drawn ? ' is-drawn' : ''}`}
              style={{ ...gridVars(row, col), ...(drawn && colorVars(players[owner].color)) }}
              aria-label={drawn ? `${label}, do jogador ${owner + 1}` : label}
              data-sound="own"
              disabled={drawn || !active}
              onClick={() => onDraw(id)}
            >
              <span className="edge-bar" />
            </button>
          )
        })}
        {DOT_CELLS.map(({ row, col }) => (
          <span key={boxId(row, col)} className="dot" style={gridVars(row, col)} />
        ))}
      </div>
    </div>
  )
}
