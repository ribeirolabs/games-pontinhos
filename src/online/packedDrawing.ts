/**
 * An initial small enough for one message to the room (up to 2,000 characters): a
 * SIDE x SIDE grid of how solid the ink is, 2 bits per cell, in base64.
 */
export const SIDE = 72
const CELLS = SIDE * SIDE
const LEVELS = 3
const LENGTH = CELLS / 4 / 3 * 4
const PACKED = new RegExp(`^[A-Za-z0-9+/]{${LENGTH}}$`)

export const isPackedDrawing = (value: unknown): value is string => typeof value === 'string' && PACKED.test(value)

/** Takes one alpha value (0 to 255) per cell. */
export function pack(alphas: Uint8ClampedArray): string {
  const bytes = new Uint8Array(CELLS / 4)
  for (let i = 0; i < CELLS; i++) {
    bytes[i >> 2]! |= Math.round(((alphas[i] ?? 0) / 255) * LEVELS) << ((i & 3) * 2)
  }
  return btoa(String.fromCharCode(...bytes))
}

export function unpack(packed: string): Uint8ClampedArray {
  const bytes = atob(packed)
  return Uint8ClampedArray.from({ length: CELLS }, (_, i) => ((bytes.charCodeAt(i >> 2) >> ((i & 3) * 2)) & LEVELS) * (255 / LEVELS))
}
