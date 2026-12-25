import { DIFFICULTIES, RULES } from '../lib/difficulty'
import type { Difficulty } from '../lib/difficulty'

type Props = {
  value: Difficulty
  onChange: (difficulty: Difficulty) => void
}

export function DifficultyPicker({ value, onChange }: Props) {
  return (
    <div className="picker" role="group" aria-label="Difficulty">
      {DIFFICULTIES.map((difficulty) => (
        <button
          key={difficulty}
          type="button"
          aria-pressed={difficulty === value}
          onClick={() => {
            if (difficulty !== value) onChange(difficulty)
          }}
        >
          {RULES[difficulty].label}
        </button>
      ))}
    </div>
  )
}
