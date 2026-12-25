import { useEffect, useState } from 'react'
import { RULES } from '../lib/difficulty'
import type { Difficulty } from '../lib/difficulty'
import {
  getStatus,
  isValidWord,
  markGuess,
  markKeys,
  pickHint,
  reuseProblem,
  WORD_LENGTH,
} from '../lib/game'
import { EMPTY_STATS, loadSave, storeSave, withNewGame } from '../lib/storage'
import { sounds, vibrate } from '../lib/sound'
import type { Game, Settings, Stats } from '../lib/storage'

/** How long the row takes to flip. Matches the tile timings in index.css. */
const REVEAL_MS = 1400
const MESSAGE_MS = 2000
const SKIP_CONFIRM_MS = 3000

function addResult(stats: Stats, won: boolean, guessCount: number): Stats {
  const streak = won ? stats.streak + 1 : 0
  return {
    played: stats.played + 1,
    streak,
    bestStreak: Math.max(stats.bestStreak, streak),
    wins: stats.wins.map((count, i) => (won && i === guessCount - 1 ? count + 1 : count)),
  }
}

export function useWordle() {
  const [save, setSave] = useState(loadSave)
  const [current, setCurrent] = useState('')
  /** Which guess is flipping over right now: 1 for the first, 0 for none. */
  const [revealingGuess, setRevealingGuess] = useState(0)
  const revealing = revealingGuess > 0
  const [shaking, setShaking] = useState(false)
  /** While a message with confirmsSkip is showing, another tap on skip goes through. */
  const [message, setMessage] = useState<{ text: string; confirmsSkip?: boolean } | null>(null)

  const { games, stats, settings } = save
  const { difficulty } = settings
  const game = games[difficulty]
  const { answer, guesses, hints } = game
  const rules = RULES[difficulty]
  const hintsLeft = rules.hints - hints.length
  const status = getStatus(guesses, answer, game.skipped)
  const finished = status !== 'playing' && !revealing

  useEffect(() => storeSave(save), [save])

  // iPhones only allow sound to start when a finger lifts, but keys play as it lands.
  useEffect(() => {
    if (!settings.sound) return
    sounds.prepare()
    window.addEventListener('pointerup', sounds.wake)
    window.addEventListener('touchend', sounds.wake)
    return () => {
      window.removeEventListener('pointerup', sounds.wake)
      window.removeEventListener('touchend', sounds.wake)
    }
  }, [settings.sound])

  useEffect(() => {
    if (!revealingGuess) return
    const timer = setTimeout(() => setRevealingGuess(0), REVEAL_MS)
    return () => clearTimeout(timer)
  }, [revealingGuess])

  useEffect(() => {
    if (!message) return
    const timer = setTimeout(
      () => setMessage(null),
      message.confirmsSkip ? SKIP_CONFIRM_MS : MESSAGE_MS,
    )
    return () => clearTimeout(timer)
  }, [message])

  /** Sound and vibration share one switch. */
  function feedback(sound: () => void, buzz: number | number[] = 0) {
    if (!settings.sound) return
    sound()
    if (buzz) vibrate(buzz)
  }

  const withGame = (changes: Partial<Game>) => ({
    ...save,
    games: { ...games, [difficulty]: { ...game, ...changes } },
  })

  const say = (text: string) => setMessage({ text })

  function newGame() {
    setSave(withNewGame(save, difficulty))
    setCurrent('')
    setMessage(null)
  }

  function submit() {
    const problem =
      current.length < WORD_LENGTH
        ? 'Not enough letters'
        : guesses.includes(current)
          ? 'Already tried that one'
          : !isValidWord(current)
            ? 'Not in the word list'
            : rules.mustReuseLetters
              ? reuseProblem(current, guesses, answer)
              : null

    if (problem) {
      say(problem)
      feedback(sounds.invalid, [30, 50, 30])
      setShaking(true)
      return
    }

    const nextGuesses = [...guesses, current]
    const result = getStatus(nextGuesses, answer, false)
    feedback(() => {
      const end = REVEAL_MS / 1000
      sounds.reveal(markGuess(current, answer))
      if (result === 'won') sounds.win(end)
      if (result === 'lost') sounds.lose(end)
    }, 15)
    setSave({
      ...withGame({ guesses: nextGuesses }),
      stats:
        result === 'playing'
          ? stats
          : {
              ...stats,
              [difficulty]: addResult(stats[difficulty], result === 'won', nextGuesses.length),
            },
    })
    setCurrent('')
    setMessage(null)
    setRevealingGuess(nextGuesses.length)
  }

  /** Handles "enter", "backspace" and single letters from either keyboard. */
  function press(key: string) {
    // Playing on means the skip was a slip.
    if (message?.confirmsSkip) setMessage(null)
    if (status !== 'playing') {
      if (key === 'enter' && finished) newGame()
    } else if (key === 'enter') {
      // A fast next guess doesn't have to wait for the flip. An empty row is just a double tap.
      if (!revealing || current.length === WORD_LENGTH) submit()
    } else if (key === 'backspace') {
      if (current) feedback(sounds.remove, 8)
      setCurrent((word) => word.slice(0, -1))
    } else if (/^[a-z]$/.test(key)) {
      if (current.length < WORD_LENGTH) feedback(sounds.key, 8)
      setCurrent((word) => (word.length < WORD_LENGTH ? word + key : word))
    }
  }

  function revealHint() {
    if (status !== 'playing' || revealing) return
    if (hintsLeft <= 0) return
    const hint = pickHint(guesses, hints, answer)
    if (hint === null) return say('You already have every letter')
    feedback(sounds.hint, 15)
    setSave(withGame({ hints: [...hints, hint] }))
  }

  /** Switches level. The word you leave is still there when you come back. */
  function setDifficulty(next: Difficulty) {
    setSave({ ...save, settings: { ...settings, difficulty: next } })
    setCurrent('')
    setRevealingGuess(0)
    setShaking(false)
    setMessage(null)
  }

  /** Shows the answer without touching the stats. Takes two taps, so a slip can't end a word. */
  function skip() {
    if (status !== 'playing' || revealing) return
    if (!message?.confirmsSkip) {
      setMessage({ text: 'Tap skip again to see the word', confirmsSkip: true })
      return
    }
    setMessage(null)
    setCurrent('')
    setSave(withGame({ skipped: true }))
  }

  return {
    answer,
    guesses,
    difficulty,
    hints,
    hintsLeft,
    current,
    status,
    finished,
    revealing,
    shaking,
    message: message?.text ?? null,
    confirmingSkip: message?.confirmsSkip ?? false,
    stats,
    settings,
    keyMarks: markKeys(revealing ? guesses.slice(0, -1) : guesses, answer),
    press,
    newGame,
    revealHint,
    skip,
    stopShaking: () => setShaking(false),
    setDifficulty,
    updateSettings: (changes: Partial<Settings>) => {
      if (changes.sound) sounds.hint()
      setSave({ ...save, settings: { ...settings, ...changes } })
    },
    resetStats: (which: Difficulty) =>
      setSave({ ...save, stats: { ...stats, [which]: EMPTY_STATS } }),
  }
}
