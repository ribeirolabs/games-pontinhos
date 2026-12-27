export function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="back" aria-label="Voltar" onClick={onClick}>
      <svg aria-hidden="true" viewBox="0 0 24 24">
        <path d="M15 5l-7 7 7 7" />
      </svg>
    </button>
  )
}
