/**
 * UI sound effects, played through Web Audio so they start instantly and can overlap.
 *
 * Tablet browsers (iOS Safari in particular) keep audio muted until the page
 * plays something inside a user gesture, so the context is resumed and primed
 * with a silent buffer on the first touch.
 */

/** square-1 is a box closed on its own; square-2 to square-4 play as a streak of boxes grows. */
const FILES = {
  click: 'click.mp3',
  dice: 'dice.mp3',
  line: 'line.mp3',
  'square-1': 'square-1.mp3',
  'square-2': 'square-2.wav',
  'square-3': 'square-3.wav',
  'square-4': 'square-4.wav',
  end: 'end.mp3',
} as const

export type SoundName = keyof typeof FILES

const SOUNDS = Object.keys(FILES) as SoundName[]

const url = (name: SoundName) => `${import.meta.env.BASE_URL}sounds/${FILES[name]}`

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
