import { BLUE, ORANGE, type PlayerColor } from '../game/players.ts'
import { colorVars, gridVars } from '../style.ts'

const ROWS = ['JOGO DOS ', 'PONTINHOS']
const OWNERS = ['bbob oob ', 'boobobbob']
const COLS = 9

const range = (length: number) => Array.from({ length }, (_, i) => i)

function ownerOf(row: number, col: number): PlayerColor | undefined {
  const owner = OWNERS[row]?.[col]
  return owner === 'b' ? BLUE : owner === 'o' ? ORANGE : undefined
}

/** The game's name written on a finished board, one letter per box. */
export function Title() {
  const rows = ROWS.length
  return (
    <h1 className="title" aria-label="Jogo dos Pontinhos">
      {range(rows).flatMap((row) =>
        range(COLS).map((col) => {
          const color = ownerOf(row, col)
          return (
            color && (
              <span key={`${row}-${col}`} className="box" style={{ ...gridVars(row, col), ...colorVars(color) }}>
                {ROWS[row]?.[col]}
              </span>
            )
          )
        }),
      )}
      {range(rows + 1).flatMap((row) =>
        range(COLS).map((col) => (
          <TitleEdge key={`h${row}-${col}`} kind="h" row={row} col={col} color={ownerOf(row, col) ?? ownerOf(row - 1, col)} />
        )),
      )}
      {range(rows).flatMap((row) =>
        range(COLS + 1).map((col) => (
          <TitleEdge key={`v${row}-${col}`} kind="v" row={row} col={col} color={ownerOf(row, col) ?? ownerOf(row, col - 1)} />
        )),
      )}
      {range(rows + 1).flatMap((row) =>
        range(COLS + 1).map((col) => <span key={`${row}-${col}`} className="dot" style={gridVars(row, col)} />),
      )}
    </h1>
  )
}

interface TitleEdgeProps {
  kind: 'h' | 'v'
  row: number
  col: number
  color: PlayerColor | undefined
}

function TitleEdge({ kind, row, col, color }: TitleEdgeProps) {
  return (
    <span
      className={`edge edge-${kind}${color ? ' is-drawn' : ''}`}
      style={{ ...gridVars(row, col), ...(color && colorVars(color)) }}
    >
      <span className="edge-bar" />
    </span>
  )
}
