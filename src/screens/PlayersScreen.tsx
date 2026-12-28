import { BackButton } from '../components/BackButton.tsx'
import { InitialPad } from '../components/InitialPad.tsx'
import { PageColor } from '../components/PageColor.tsx'
import { Swatches } from '../components/Swatches.tsx'
import { otherPlayer, type PlayerIndex } from '../game/engine.ts'
import type { Player, Players } from '../game/players.ts'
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
      <PageColor color={players[0].color.tint} />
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
            <Swatches color={player.color} taken={taken} onPick={(color) => update(index, { color })} />
          </section>
        )
      })}
      <BackButton onClick={onBack} />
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
