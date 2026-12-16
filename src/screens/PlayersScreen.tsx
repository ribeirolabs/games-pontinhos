import { CornerDots } from '../components/CornerDots.tsx'
import { otherPlayer, type PlayerIndex } from '../game/engine.ts'
import { COLORS, type Player, type Players } from '../game/players.ts'
import { colorVars } from '../style.ts'

interface PlayersScreenProps {
  players: Players
  onChange: (players: Players) => void
  onBack: () => void
  onPlay: () => void
}

/** Keeps only the last letter typed, so typing again replaces the initial. */
const lastLetter = (text: string) => Array.from(text.trim()).at(-1)?.toLocaleUpperCase('pt-BR') ?? ''

export function PlayersScreen({ players, onChange, onBack, onPlay }: PlayersScreenProps) {
  const update = (index: PlayerIndex, change: Partial<Player>) => {
    const next: [Player, Player] = [...players]
    next[index] = { ...next[index], ...change }
    onChange(next)
  }

  return (
    <main className="screen players">
      {([0, 1] as const).map((index) => {
        const player = players[index]
        const taken = players[otherPlayer(index)].color
        return (
          <section key={index} className="player-setup" style={colorVars(player.color)}>
            <div className="initial-box initial-input">
              <input
                aria-label={`Inicial do jogador ${index + 1}`}
                value={player.initial}
                placeholder="?"
                autoComplete="off"
                autoCapitalize="characters"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="done"
                onFocus={(event) => event.target.select()}
                onChange={(event) => update(index, { initial: lastLetter(event.target.value) })}
                onKeyDown={(event) => event.key === 'Enter' && event.currentTarget.blur()}
              />
              <CornerDots />
            </div>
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
        disabled={players.some((player) => !player.initial)}
        onClick={onPlay}
      >
        Jogar
      </button>
    </main>
  )
}
