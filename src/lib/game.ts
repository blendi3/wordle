import { ALLOWED } from '../data/allowed'
import { RULES } from './difficulty'
import type { Difficulty } from './difficulty'

export const WORD_LENGTH = 5
export const MAX_GUESSES = 6

export type Mark = 'correct' | 'present' | 'absent'
export type Status = 'playing' | 'won' | 'lost' | 'skipped'

const VALID_WORDS = new Set([...RULES.medium.words, ...ALLOWED])

export function isValidWord(word: string) {
  return VALID_WORDS.has(word)
}

/** Picks a random answer that hasn't come up recently. */
export function pickAnswer(difficulty: Difficulty, recent: string[]) {
  const { words } = RULES[difficulty]
  const inPlay = new Set(words)
  // Hold back at most two thirds of the list, so there is always plenty to pick from.
  const limit = Math.floor((words.length * 2) / 3)
  const seen = new Set(recent.filter((word) => inPlay.has(word)).slice(-limit))
  const pool = words.filter((word) => !seen.has(word))
  return pool[Math.floor(Math.random() * pool.length)]
}

/**
 * Marks each letter of a guess. Correct letters are claimed first, so a repeated
 * letter is only marked "present" as many times as the answer still has it.
 */
export function markGuess(guess: string, answer: string): Mark[] {
  const marks: Mark[] = Array.from({ length: WORD_LENGTH }, () => 'absent')
  const remaining = new Map<string, number>()

  for (let i = 0; i < WORD_LENGTH; i++) {
    if (guess[i] === answer[i]) marks[i] = 'correct'
    else remaining.set(answer[i], (remaining.get(answer[i]) ?? 0) + 1)
  }

  for (let i = 0; i < WORD_LENGTH; i++) {
    const left = remaining.get(guess[i]) ?? 0
    if (marks[i] !== 'correct' && left > 0) {
      marks[i] = 'present'
      remaining.set(guess[i], left - 1)
    }
  }

  return marks
}

/** Best mark seen so far for every letter, used to color the keyboard. */
export function markKeys(guesses: string[], answer: string) {
  const rank: Record<Mark, number> = { absent: 0, present: 1, correct: 2 }
  const keys: Record<string, Mark> = {}

  for (const guess of guesses) {
    markGuess(guess, answer).forEach((mark, i) => {
      const known = keys[guess[i]]
      if (!known || rank[mark] > rank[known]) keys[guess[i]] = mark
    })
  }

  return keys
}

/** Checks that every letter found so far is reused. Returns what's wrong, or null. */
export function reuseProblem(guess: string, guesses: string[], answer: string) {
  for (const previous of guesses) {
    const marks = markGuess(previous, answer)
    const needed = new Map<string, number>()

    for (let i = 0; i < WORD_LENGTH; i++) {
      const letter = previous[i]
      if (marks[i] === 'correct' && guess[i] !== letter) {
        return `Letter ${i + 1} must be ${letter.toUpperCase()}`
      }
      if (marks[i] !== 'absent') needed.set(letter, (needed.get(letter) ?? 0) + 1)
    }

    for (const [letter, count] of needed) {
      if (guess.split(letter).length - 1 < count) {
        return `Guess must contain ${letter.toUpperCase()}`
      }
    }
  }

  return null
}

/** How many possible answers were left after each guess. */
export function countRemaining(guesses: string[], answer: string, difficulty: Difficulty) {
  let { words } = RULES[difficulty]
  return guesses.map((guess) => {
    const marks = markGuess(guess, answer).join()
    words = words.filter((word) => markGuess(guess, word).join() === marks)
    return words.length
  })
}

/** Picks a position that isn't solved or hinted yet, or null if there is nothing to reveal. */
export function pickHint(guesses: string[], hints: number[], answer: string) {
  const open = [...answer]
    .map((_, i) => i)
    .filter((i) => !hints.includes(i) && !guesses.some((guess) => guess[i] === answer[i]))
  return open.length > 0 ? open[Math.floor(Math.random() * open.length)] : null
}

export function getStatus(guesses: string[], answer: string, skipped: boolean): Status {
  if (guesses.at(-1) === answer) return 'won'
  if (skipped) return 'skipped'
  return guesses.length >= MAX_GUESSES ? 'lost' : 'playing'
}
