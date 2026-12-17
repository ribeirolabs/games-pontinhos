import { useCallback, useEffect, useEffectEvent, useMemo, useReducer, useState } from 'react'
import { Board } from '../components/Board.tsx'
import { CornerDots } from '../components/CornerDots.tsx'
import { Dice } from '../components/Dice.tsx'
import { Initial } from '../components/Initial.tsx'
import { canDraw, gameReducer, isGameOver, isTurnDone, newGame, readBoard, type PlayerIndex } from '../game/engine.ts'
import type { Players } from '../game/players.ts'
import { playSound } from '../sound.ts'
import { colorVars } from '../style.ts'

/** Pauses that let the players see the last line before the screen changes. */
const PASS_MS = 900
const FINISH_MS = 1600

const total = (scores: readonly [number, number]) => scores[0] + scores[1]

interface GameScreenProps {
  players: Players
  starter: PlayerIndex
  onExit: () => void
  onFinish: (scores: readonly [number, number]) => void
}

export function GameScreen({ players, starter, onExit, onFinish }: GameScreenProps) {
  const [game, dispatch] = useReducer(gameReducer, starter, newGame)
  const [confirmingExit, setConfirmingExit] = useState(false)
  const board = useMemo(() => readBoard(game.moves), [game.moves])
  const turnDone = isTurnDone(game)
  const gameOver = isGameOver(game)

  const endTurn = useEffectEvent(() => {
    if (gameOver) onFinish(board.scores)
    else dispatch({ type: 'pass' })
  })

  useEffect(() => {
    if (!turnDone) return
    const timer = setTimeout(() => endTurn(), gameOver ? FINISH_MS : PASS_MS)
    return () => clearTimeout(timer)
  }, [turnDone, gameOver])

  const roll = useCallback((value: number) => {
    setConfirmingExit(false)
    dispatch({ type: 'roll', value })
  }, [])

  const draw = (edge: string) => {
    setConfirmingExit(false)
    if (canDraw(game) && !board.edges.has(edge)) {
      const after = readBoard([...game.moves, { edge, player: game.current }])
      const closed = total(after.scores) > total(board.scores)
      playSound(closed ? (game.current === 0 ? 'square-1' : 'square-2') : 'line')
    }
    dispatch({ type: 'draw', edge })
  }

  return (
    <main className="screen game" style={colorVars(players[game.current].color)}>
      <Board board={board} players={players} active={canDraw(game)} onDraw={draw} />
      {([0, 1] as const).map((index) => {
        const { drawing, color } = players[index]
        return (
          <section key={index} className={`side side-${index}`} style={colorVars(color)}>
            <div className="initial-box side-initial">
              <Initial drawing={drawing} />
              <CornerDots />
            </div>
            <span className="side-score" aria-label={`${board.scores[index]} quadrados`}>
              {board.scores[index]}
            </span>
            {game.current === index && (
              <div className="turn">
                <Dice value={game.dice} onRoll={roll} />
                <div className="turn-lines">
                  {game.dice === null
                    ? 'Jogue o dado'
                    : Array.from({ length: game.quota }, (_, i) => (
                        <span key={i} className={i < game.quota - game.drawn ? 'stroke is-left' : 'stroke'} />
                      ))}
                </div>
              </div>
            )}
          </section>
        )
      })}
      <button
        type="button"
        className={`exit${confirmingExit ? ' is-confirming' : ''}`}
        onClick={() => (confirmingExit ? onExit() : setConfirmingExit(true))}
      >
        {confirmingExit ? 'Sair mesmo?' : 'Sair'}
      </button>
    </main>
  )
}
