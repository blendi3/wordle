import { EVERYDAY_WORDS, TRICKY_WORDS } from '../data/answers'

export type Difficulty = 'easy' | 'medium' | 'hard'

export const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard']

type Rules = {
  label: string
  /** Shown under the level buttons. */
  summary: string
  words: string[]
  hints: number
  /** Letters you find must be used in every guess after that. */
  mustReuseLetters: boolean
}

export const RULES: Record<Difficulty, Rules> = {
  easy: {
    label: 'Easy',
    summary: 'Everyday words, 3 hints',
    words: EVERYDAY_WORDS,
    hints: 3,
    mustReuseLetters: false,
  },
  medium: {
    label: 'Medium',
    summary: 'Mixed words, 1 hint',
    words: [...EVERYDAY_WORDS, ...TRICKY_WORDS],
    hints: 1,
    mustReuseLetters: false,
  },
  hard: {
    label: 'Hard',
    summary: 'Tricky words, no hints, reuse found letters',
    words: TRICKY_WORDS,
    hints: 0,
    mustReuseLetters: true,
  },
}
