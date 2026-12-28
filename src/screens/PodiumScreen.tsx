import { CornerDots } from '../components/CornerDots.tsx'
import { Initial } from '../components/Initial.tsx'
import { PageColor } from '../components/PageColor.tsx'
import type { PlayerIndex } from '../game/engine.ts'
import type { Players } from '../game/players.ts'
import { colorVars } from '../style.ts'

interface PodiumScreenProps {
  players: Players
  scores: readonly [number, number]
  leaveLabel: string
  onLeave: () => void
  /** Missing while there is nobody to play with. */
  onPlayAgain?: (() => void) | undefined
}

export function PodiumScreen({ players, scores, leaveLabel, onLeave, onPlayAgain }: PodiumScreenProps) {
  const tie = scores[0] === scores[1]
  const order: readonly PlayerIndex[] = scores[1] > scores[0] ? [1, 0] : [0, 1]
  const winner = order[0]!

  return (
    <main className={`screen podium${tie ? ' is-tie' : ''}`} style={colorVars(players[winner].color)}>
      <PageColor color={tie ? '#f3f4f7' : players[winner].color.tint} />
      <div className="podium-steps">
        {order.map((index, position) => {
          const first = tie || position === 0
          const { drawing, color } = players[index]
          return (
            <section key={index} className={`step ${first ? 'step-first' : 'step-second'}`} style={colorVars(color)}>
              <div className="initial-box">
                <Initial drawing={drawing} />
                <CornerDots />
              </div>
              <div className="step-block">
                <span className="step-place">{first ? '1º' : '2º'}</span>
                <span className="step-score">
                  {scores[index]} {scores[index] === 1 ? 'quadrado' : 'quadrados'}
                </span>
              </div>
            </section>
          )
        })}
      </div>
      <div className="podium-actions">
        <button type="button" className="button button-secondary" onClick={onLeave}>
          {leaveLabel}
        </button>
        <button type="button" className="button button-primary" disabled={!onPlayAgain} onClick={onPlayAgain}>
          Jogar de novo
        </button>
      </div>
    </main>
  )
}
