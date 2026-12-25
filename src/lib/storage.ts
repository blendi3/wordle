import { DIFFICULTIES } from './difficulty'
import type { Difficulty } from './difficulty'
import { MAX_GUESSES, pickAnswer } from './game'

export type Game = {
  answer: string
  guesses: string[]
  /** Positions revealed by hints. */
  hints: number[]
  skipped: boolean
}

export type Stats = {
  played: number
  streak: number
  bestStreak: number
  /** wins[0] is words solved in one guess, wins[5] in six. */
  wins: number[]
}

export type Settings = {
  difficulty: Difficulty
  highContrast: boolean
  sound: boolean
}

export type Save = {
  /** Every level keeps its own word, so switching never loses progress. */
  games: Record<Difficulty, Game>
  stats: Record<Difficulty, Stats>
  settings: Settings
  /** Latest answers, so words don't repeat. */
  recent: string[]
}

/** The first version: one word at a time and no difficulty levels. */
type SaveV1 = {
  game: { answer: string; guesses: string[]; hint: number | null; skipped: boolean }
  stats: Stats
  settings: { hardMode: boolean; highContrast: boolean; sound?: boolean }
  recent: string[]
}

/** The second version: difficulty levels, but still one word at a time. */
type SaveV2 = Omit<Save, 'games'> & { game: Game & { difficulty: Difficulty } }

const KEY = 'wordle-save'
const RECENT_LIMIT = 2000

export const EMPTY_STATS: Stats = {
  played: 0,
  streak: 0,
  bestStreak: 0,
  wins: Array.from({ length: MAX_GUESSES }, () => 0),
}

/** Starts a fresh word on one level and remembers it as recently used. */
export function withNewGame(save: Save, difficulty: Difficulty): Save {
  const answer = pickAnswer(difficulty, save.recent)
  return {
    ...save,
    games: { ...save.games, [difficulty]: { answer, guesses: [], hints: [], skipped: false } },
    recent: [...save.recent, answer].slice(-RECENT_LIMIT),
  }
}

/** Fills in a fresh word on every level that doesn't have one yet. */
function withAllGames(save: Omit<Save, 'games'>, games: Partial<Save['games']> = {}): Save {
  return DIFFICULTIES.filter((difficulty) => !games[difficulty]).reduce(withNewGame, {
    ...save,
    games: games as Save['games'],
  })
}

/** Earlier stats count as Medium, or Hard if hard mode was on. */
function upgradeV1({ game, stats, settings, recent }: SaveV1): Save {
  const difficulty = settings.hardMode ? 'hard' : 'medium'
  const { answer, guesses, hint, skipped } = game
  return withAllGames(
    {
      stats: { easy: EMPTY_STATS, medium: EMPTY_STATS, hard: EMPTY_STATS, [difficulty]: stats },
      settings: {
        difficulty,
        highContrast: settings.highContrast,
        sound: settings.sound ?? true,
      },
      recent,
    },
    // The unfinished word may not be a tricky one, so it always finishes on Medium.
    { medium: { answer, guesses, hints: hint === null ? [] : [hint], skipped } },
  )
}

function upgradeV2({ game, ...save }: SaveV2): Save {
  const { difficulty, ...rest } = game
  return withAllGames(save, { [difficulty]: rest })
}

export function loadSave(): Save {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const save = JSON.parse(raw) as Save | SaveV1 | SaveV2
      if ('games' in save) return save
      return 'difficulty' in save.game ? upgradeV2(save as SaveV2) : upgradeV1(save as SaveV1)
    }
  } catch {
    // Storage is blocked or the save is damaged: start fresh.
  }
  return withAllGames({
    stats: { easy: EMPTY_STATS, medium: EMPTY_STATS, hard: EMPTY_STATS },
    settings: { difficulty: 'medium', highContrast: false, sound: true },
    recent: [],
  })
}

export function storeSave(save: Save) {
  try {
    localStorage.setItem(KEY, JSON.stringify(save))
  } catch {
    // The game still works, it just won't be remembered.
  }
}
