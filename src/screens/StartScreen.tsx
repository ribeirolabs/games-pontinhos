import { PageColor } from '../components/PageColor.tsx'
import { Title } from '../components/Title.tsx'

interface StartScreenProps {
  onStart: () => void
  /** Missing when this copy of the game has no room server. */
  onOnline?: (() => void) | undefined
}

export function StartScreen({ onStart, onOnline }: StartScreenProps) {
  return (
    <main className="screen start">
      <PageColor color="#ffffff" />
      <Title />
      <div className="start-actions">
        <button type="button" className="button button-primary" onClick={onStart}>
          {onOnline ? 'Neste aparelho' : 'Começar'}
        </button>
        {onOnline && (
          <button type="button" className="button button-secondary" onClick={onOnline}>
            Online
          </button>
        )}
      </div>
    </main>
  )
}
