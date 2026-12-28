import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react'
import { Board } from '../components/Board.tsx'
import { CornerDots } from '../components/CornerDots.tsx'
import { Dice } from '../components/Dice.tsx'
import { Initial } from '../components/Initial.tsx'
import { PageColor } from '../components/PageColor.tsx'
import { useDiceRoll } from '../components/useDiceRoll.ts'
import { boxesClosedBy, canDraw, readBoard, type GameState, type PlayerIndex } from '../game/engine.ts'
import type { Players } from '../game/players.ts'
import { playSound } from '../sound.ts'
import { colorVars } from '../style.ts'

interface GameScreenProps {
  game: GameState
  players: Players
  /** The player on this device, or null when both share it. */
  me: PlayerIndex | null
  /** The player who left or lost the signal. */
  away?: PlayerIndex | undefined
  /** Nobody can play for now: someone is away, or this device lost the signal. */
  paused?: boolean
  /** Something the players should know, such as a lost signal. */
  notice?: string | undefined
  onRoll: () => void
  onDraw: (edge: string) => void
  onExit: () => void
}

export function GameScreen({ game, players, me, away, paused = false, notice, onRoll, onDraw, onExit }: GameScreenProps) {
  const [confirmingExit, setConfirmingExit] = useState(false)
  const board = useMemo(() => readBoard(game.moves), [game.moves])
  const { face, shake, rolling } = useDiceRoll(game.dice)
  const myTurn = me === null || me === game.current
  const canPlay = myTurn && !paused
  useMoveSounds(game)

  const roll = () => {
    setConfirmingExit(false)
    onRoll()
  }

  const canRoll = canPlay && game.dice === null
  useSpaceKey(canRoll, roll)

  const draw = (edge: string) => {
    setConfirmingExit(false)
    onDraw(edge)
  }

  return (
    <main className={`screen game${paused ? ' is-paused' : ''}`} style={colorVars(players[game.current].color)}>
      <Board board={board} players={players} active={canPlay && !rolling && canDraw(game)} onDraw={draw} />
      {([0, 1] as const).map((index) => {
        const { drawing, color } = players[index]
        return (
          <section key={index} className={`side side-${index}${away === index ? ' is-away' : ''}`} style={colorVars(color)}>
            <div className="initial-box side-initial">
              <Initial drawing={drawing} />
              <CornerDots />
            </div>
            <span className="side-score" aria-label={`${board.scores[index]} quadrados`}>
              {board.scores[index]}
            </span>
            {me === index && <span className="side-me">Você</span>}
            {away === index && (
              <span className="side-me side-away" role="status">
                Ausente
              </span>
            )}
            {game.current === index && (
              <div className="turn">
                <Dice
                  value={rolling ? null : game.dice}
                  face={face}
                  shake={shake}
                  canRoll={canRoll}
                  onRoll={roll}
                />
                <div className="turn-lines">
                  {paused
                    ? 'Jogo pausado'
                    : game.dice === null || rolling
                      ? myTurn
                        ? 'Jogue o dado'
                        : 'Espere a vez'
                      : Array.from({ length: game.quota }, (_, i) => (
                          <span key={i} className={i < game.quota - game.drawn ? 'stroke is-left' : 'stroke'} />
                        ))}
                </div>
              </div>
            )}
          </section>
        )
      })}
      {notice && (
        <p className="notice" role="status">
          {notice}
        </p>
      )}
      <PageColor color={players[game.current].color.tint} />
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

/** While `active`, the space bar does this instead of pressing the focused button. */
function useSpaceKey(active: boolean, onPress: () => void) {
  const press = useEffectEvent(onPress)
  useEffect(() => {
    if (!active) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code !== 'Space' || event.ctrlKey || event.metaKey || event.altKey) return
      event.preventDefault()
      // Held down from before the turn started, it isn't a new press.
      if (!event.repeat) press()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [active])
}

/** Every new line is heard, whoever drew it. Coming back to a game in progress is silent. */
function useMoveSounds({ moves, drawn }: GameState) {
  const heard = useRef(moves.length)
  useEffect(() => {
    const isNext = moves.length === heard.current + 1
    heard.current = moves.length
    if (!isNext) return
    const streak = boxesClosedBy(moves, drawn)
    const closed = streak > boxesClosedBy(moves.slice(0, -1), drawn - 1)
    playSound(closed ? `square-${Math.min(streak, 4) as 1 | 2 | 3 | 4}` : 'line')
  }, [moves, drawn])
}
