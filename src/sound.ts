/**
 * UI sound effects, played through Web Audio so they start instantly and can overlap.
 *
 * Tablet browsers (iOS Safari in particular) keep audio muted until the page
 * plays something inside a user gesture, so the context is resumed and primed
 * with a silent buffer on the first touch.
 */

export type SoundName = 'click' | 'dice' | 'line' | 'square' | 'end'

/** Files that can play as 'square', picked with the admin control (?admin). */
export const SQUARE_VARIANTS = ['square', 'square-2', 'square-3'] as const
export type SquareVariant = (typeof SQUARE_VARIANTS)[number]

const SQUARE_KEY = 'pontinhos:square-sound'
const FILES: readonly string[] = ['click', 'dice', 'line', 'end', ...SQUARE_VARIANTS]

const url = (file: string) => `${import.meta.env.BASE_URL}sounds/${file}.mp3`

let context: AudioContext | null = null
const buffers = new Map<string, AudioBuffer>()
let squareVariant: SquareVariant = readSquareVariant()

function readSquareVariant(): SquareVariant {
  try {
    const saved = localStorage.getItem(SQUARE_KEY)
    return SQUARE_VARIANTS.find((variant) => variant === saved) ?? 'square'
  } catch {
    return 'square'
  }
}

export const getSquareVariant = () => squareVariant

export function setSquareVariant(variant: SquareVariant) {
  squareVariant = variant
  try {
    localStorage.setItem(SQUARE_KEY, variant)
  } catch {
    // Storage can be blocked; the choice then lasts until the page reloads.
  }
}

function getContext(): AudioContext | null {
  if (context) return context
  if (typeof AudioContext === 'undefined') return null
  context = new AudioContext()
  for (const file of FILES) void load(context, file)
  return context
}

async function load(ctx: AudioContext, file: string) {
  try {
    const response = await fetch(url(file))
    if (!response.ok) return
    buffers.set(file, await ctx.decodeAudioData(await response.arrayBuffer()))
  } catch {
    // A missing or undecodable sound just stays silent.
  }
}

function unlock() {
  const ctx = getContext()
  if (!ctx) return
  if (ctx.state !== 'running') void ctx.resume()
  // Playing a silent buffer inside the gesture is what finally unmutes iOS.
  const source = ctx.createBufferSource()
  source.buffer = ctx.createBuffer(1, 1, 22050)
  source.connect(ctx.destination)
  source.start()
}

export function playSound(name: SoundName) {
  const ctx = getContext()
  const buffer = buffers.get(name === 'square' ? squareVariant : name)
  if (!ctx || !buffer) return
  if (ctx.state !== 'running') void ctx.resume()
  const source = ctx.createBufferSource()
  source.buffer = buffer
  source.connect(ctx.destination)
  source.start()
}

/**
 * Unlocks audio on the first touch and gives every plain button a click.
 * Buttons with their own sound (the dice, the board lines) set data-sound="own".
 */
export function installSounds() {
  const events = ['pointerdown', 'touchend', 'keydown'] as const
  const onFirstGesture = () => {
    unlock()
    if (context?.state === 'running') for (const event of events) removeEventListener(event, onFirstGesture, true)
  }
  getContext()
  for (const event of events) addEventListener(event, onFirstGesture, true)

  addEventListener('click', (event) => {
    const button = (event.target as Element | null)?.closest?.('button')
    if (button && !button.disabled && button.dataset.sound !== 'own') playSound('click')
  })
}
