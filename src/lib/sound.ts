import type { Mark } from './game'

/** Every sound is generated here, so there are no audio files to load. */
let context: AudioContext | null = null
let output: AudioNode | null = null

function setUp() {
  if (!context) {
    context = new AudioContext()
    const volume = context.createGain()
    volume.gain.value = 0.35
    // Rounds off the highs so everything stays soft.
    const filter = context.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 2600
    volume.connect(filter).connect(context.destination)
    output = volume
  }
  return context
}

function start() {
  const audio = setUp()
  // Phones pause audio when the app goes to the background.
  if (audio.state !== 'running') void audio.resume()
  return audio
}

type Note = {
  pitch: number
  /** Seconds from now. */
  at?: number
  length?: number
  volume?: number
  /** Pitch it slides to by the end. */
  slideTo?: number
}

function play(notes: Note[]) {
  try {
    const audio = start()
    for (const { pitch, at = 0, length = 0.3, volume = 0.5, slideTo } of notes) {
      const from = audio.currentTime + at
      const tone = audio.createOscillator()
      const envelope = audio.createGain()

      tone.type = 'triangle'
      tone.frequency.setValueAtTime(pitch, from)
      if (slideTo) tone.frequency.exponentialRampToValueAtTime(slideTo, from + length)

      envelope.gain.setValueAtTime(0.0001, from)
      envelope.gain.exponentialRampToValueAtTime(volume, from + 0.008)
      envelope.gain.exponentialRampToValueAtTime(0.0001, from + length)

      tone.connect(envelope).connect(output!)
      tone.start(from)
      tone.stop(from + length + 0.02)
    }
  } catch {
    // No audio available: play silently.
  }
}

const MARK_PITCH: Record<Mark, number> = { absent: 220, present: 392, correct: 523.25 }

export const sounds = {
  /** Does the slow setup early, so the first key press is instant. */
  prepare: () => {
    try {
      setUp()
    } catch {
      // No audio available.
    }
  },
  /** Gets audio running without playing anything. */
  wake: () => {
    try {
      start()
    } catch {
      // No audio available.
    }
  },
  key: () => play([{ pitch: 340, slideTo: 240, length: 0.05, volume: 0.3 }]),
  remove: () => play([{ pitch: 230, slideTo: 170, length: 0.06, volume: 0.3 }]),
  invalid: () =>
    play([
      { pitch: 180, length: 0.14 },
      { pitch: 150, at: 0.1, length: 0.2 },
    ]),
  hint: () =>
    play([
      { pitch: 659.25, length: 0.35, volume: 0.35 },
      { pitch: 987.77, at: 0.09, length: 0.5, volume: 0.3 },
    ]),
  /** One note per tile, timed to when each tile shows its color. */
  reveal: (marks: Mark[]) =>
    play(marks.map((mark, i) => ({ pitch: MARK_PITCH[mark], at: 0.23 + i * 0.16, volume: 0.4 }))),
  win: (delay: number) =>
    play(
      [523.25, 659.25, 783.99, 1046.5].map((pitch, i) => ({
        pitch,
        at: delay + i * 0.09,
        length: 1.3,
        volume: 0.35,
      })),
    ),
  lose: (delay: number) =>
    play([
      { pitch: 392, at: delay, length: 0.6, volume: 0.35 },
      { pitch: 329.63, at: delay + 0.18, length: 0.9, volume: 0.35 },
    ]),
}

export function vibrate(pattern: number | number[]) {
  // Does nothing on iPhone, where browsers don't support it.
  navigator.vibrate?.(pattern)
}
