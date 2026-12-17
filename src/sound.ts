/**
 * UI sound effects, played through Web Audio so they start instantly and can overlap.
 *
 * Tablet browsers (iOS Safari in particular) keep audio muted until the page
 * plays something inside a user gesture, so the context is resumed and primed
 * with a silent buffer on the first touch.
 */

/** square-1 and square-2 are the box sounds of player 1 and player 2. */
export type SoundName = 'click' | 'dice' | 'line' | 'square-1' | 'square-2' | 'end'

const SOUNDS: readonly SoundName[] = ['click', 'dice', 'line', 'square-1', 'square-2', 'end']

const url = (name: SoundName) => `${import.meta.env.BASE_URL}sounds/${name}.mp3`

let context: AudioContext | null = null
const buffers = new Map<SoundName, AudioBuffer>()

function getContext(): AudioContext | null {
  if (context) return context
  if (typeof AudioContext === 'undefined') return null
  context = new AudioContext()
  for (const name of SOUNDS) void load(context, name)
  return context
}

async function load(ctx: AudioContext, name: SoundName) {
  try {
    const response = await fetch(url(name))
    if (!response.ok) return
    buffers.set(name, await ctx.decodeAudioData(await response.arrayBuffer()))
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
  const buffer = buffers.get(name)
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
