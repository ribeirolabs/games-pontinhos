import { InitialPad } from '../components/InitialPad.tsx'
import { otherPlayer, type PlayerIndex } from '../game/engine.ts'
import { COLORS, type Player, type Players } from '../game/players.ts'
import { colorVars } from '../style.ts'

interface PlayersScreenProps {
  players: Players
  onChange: (update: (players: Players) => Players) => void
  onBack: () => void
  onPlay: () => void
}

export function PlayersScreen({ players, onChange, onBack, onPlay }: PlayersScreenProps) {
  const update = (index: PlayerIndex, change: Partial<Player>) => {
    onChange((current) => {
      const next: [Player, Player] = [...current]
      next[index] = { ...next[index], ...change }
      return next
    })
  }

  return (
    <main className="screen players">
      {([0, 1] as const).map((index) => {
        const player = players[index]
        const taken = players[otherPlayer(index)].color
        return (
          <section key={index} className="player-setup" style={colorVars(player.color)}>
            <InitialPad
              label={`Desenho da inicial do jogador ${index + 1}`}
              drawing={player.drawing}
              color={player.color}
              onChange={(drawing) => update(index, { drawing })}
            />
            <div className="swatches">
              {COLORS.filter((color) => color !== taken).map((color) => (
                <button
                  key={color.name}
                  type="button"
                  className="swatch"
                  style={{ background: color.main }}
                  aria-label={color.name}
                  aria-pressed={color === player.color}
                  onClick={() => update(index, { color })}
                />
              ))}
            </div>
          </section>
        )
      })}
      <button type="button" className="back" aria-label="Voltar" onClick={onBack}>
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path d="M15 5l-7 7 7 7" />
        </svg>
      </button>
      <button
        type="button"
        className="button button-primary play"
        disabled={players.some((player) => !player.drawing)}
        onClick={onPlay}
      >
        Jogar
      </button>
    </main>
  )
}
