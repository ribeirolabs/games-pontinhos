import { useEffect, useEffectEvent, useReducer } from 'react'
import { gameReducer, isGameOver, isTurnDone, newGame, readBoard, rollDice, type PlayerIndex } from '../game/engine.ts'
import type { Players } from '../game/players.ts'
import { FINISH_MS, PASS_MS } from '../game/timing.ts'
import { GameScreen } from './GameScreen.tsx'

interface LocalGameScreenProps {
  players: Players
  starter: PlayerIndex
  onExit: () => void
  onFinish: (scores: readonly [number, number]) => void
}

/** A match with both players on this device. */
export function LocalGameScreen({ players, starter, onExit, onFinish }: LocalGameScreenProps) {
  const [game, dispatch] = useReducer(gameReducer, starter, newGame)
  const turnDone = isTurnDone(game)
  const gameOver = isGameOver(game)

  const endTurn = useEffectEvent(() => {
    if (gameOver) onFinish(readBoard(game.moves).scores)
    else dispatch({ type: 'pass' })
  })

  useEffect(() => {
    if (!turnDone) return
    const timer = setTimeout(() => endTurn(), gameOver ? FINISH_MS : PASS_MS)
    return () => clearTimeout(timer)
  }, [turnDone, gameOver])

  return (
    <GameScreen
      game={game}
      players={players}
      me={null}
      onRoll={() => dispatch({ type: 'roll', value: rollDice() })}
      onDraw={(edge) => dispatch({ type: 'draw', edge })}
      onExit={onExit}
    />
  )
}
