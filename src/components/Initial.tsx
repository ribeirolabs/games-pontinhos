/**
 * A player's drawn initial, filling its parent. The PNG is used as a mask, so the
 * drawing always takes the parent's text color.
 */
export function Initial({ drawing }: { drawing: string }) {
  const image = `url("${drawing}")`
  return <span className="initial" aria-hidden="true" style={{ maskImage: image, WebkitMaskImage: image }} />
}
