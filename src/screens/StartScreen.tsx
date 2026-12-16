import { Title } from '../components/Title.tsx'

export function StartScreen({ onStart }: { onStart: () => void }) {
  return (
    <main className="screen start">
      <Title />
      <button type="button" className="button button-primary" onClick={onStart}>
        Começar
      </button>
    </main>
  )
}
