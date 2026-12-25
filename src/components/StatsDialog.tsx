import { useState } from 'react'
import { RULES } from '../lib/difficulty'
import type { Difficulty } from '../lib/difficulty'
import type { Stats } from '../lib/storage'
import { Dialog } from './Dialog'
import { DifficultyPicker } from './DifficultyPicker'

type Props = {
  stats: Record<Difficulty, Stats>
  difficulty: Difficulty
  /** Switches the game to that level, not just the numbers shown here. */
  onDifficulty: (difficulty: Difficulty) => void
  onReset: (difficulty: Difficulty) => void
  onClose: () => void
}

export function StatsDialog({ stats: allStats, difficulty, onDifficulty, onReset, onClose }: Props) {
  const [confirming, setConfirming] = useState(false)
  const stats = allStats[difficulty]
  const won = stats.wins.reduce((sum, count) => sum + count, 0)
  const label = RULES[difficulty].label
  const most = Math.max(...stats.wins, 1)

  const totals = [
    ['Played', stats.played],
    ['Solved', stats.played ? `${Math.round((won / stats.played) * 100)}%` : '0%'],
    ['In a row', stats.streak],
    ['Best run', stats.bestStreak],
  ]

  return (
    <Dialog title="Stats" onClose={onClose}>
      <div className="mt-4">
        <DifficultyPicker
          value={difficulty}
          onChange={(next) => {
            onDifficulty(next)
            setConfirming(false)
          }}
        />
        <p className="mt-2 text-center text-(--muted)">{RULES[difficulty].summary}</p>
      </div>

      <dl className="mt-5 grid grid-cols-4 gap-2 text-center">
        {totals.map(([label, value]) => (
          <div key={label} className="flex flex-col-reverse">
            <dt className="text-sm text-(--muted)">{label}</dt>
            <dd className="text-3xl font-extrabold">{value}</dd>
          </div>
        ))}
      </dl>

      <h3 className="mt-7 mb-3 font-bold">Guesses needed</h3>
      {won === 0 ? (
        <p className="text-(--muted)">Solve your first {label} word and it shows up here.</p>
      ) : (
        <ol className="grid gap-1.5">
          {stats.wins.map((count, i) => (
            <li key={i} className="flex items-center gap-3 tabular-nums">
              <span className="w-3 font-bold">{i + 1}</span>
              <span className="flex-1">
                <span
                  className={`stat-bar ${count ? 'correct' : ''}`}
                  style={{ width: `${(count / most) * 100}%` }}
                >
                  {count}
                </span>
              </span>
            </li>
          ))}
        </ol>
      )}

      {stats.played > 0 && (
        <button
          type="button"
          className="text-button mt-6"
          onClick={() => {
            if (confirming) onReset(difficulty)
            setConfirming(!confirming)
          }}
        >
          {confirming ? `Tap again to erase your ${label} stats` : `Reset ${label} stats`}
        </button>
      )}
    </Dialog>
  )
}
