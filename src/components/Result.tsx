import { useMeaning } from '../hooks/useMeaning'
import type { Difficulty } from '../lib/difficulty'
import { countRemaining } from '../lib/game'
import type { Status } from '../lib/game'

type Props = {
  status: Status
  answer: string
  difficulty: Difficulty
  guesses: string[]
  onNext: () => void
}

const PRAISE = ['Unbelievable!', 'Brilliant!', 'Great solve!', 'Nicely done!', 'Got it!', 'Just made it!']

export function Result({ status, answer, difficulty, guesses, onNext }: Props) {
  const meaning = useMeaning(answer)
  const remaining = countRemaining(guesses, answer, difficulty)
  const title =
    status === 'won' ? PRAISE[guesses.length - 1] : status === 'lost' ? 'So close' : 'Skipped'

  return (
    <div className="result" role="status">
      <p className="font-bold text-(--muted)">{title}</p>
      <p className="text-3xl font-black uppercase">{answer}</p>

      <p className="max-w-sm text-lg leading-snug text-balance">
        {meaning?.type && <em className="text-(--muted)">{meaning.type}: </em>}
        {meaning?.text}
      </p>

      {remaining.length > 0 && (
        <div className="mt-3">
          <h2 className="text-sm text-(--muted)">Possible words left after each guess</h2>
          <ol className="review">
            {remaining.map((count, i) => (
              <li key={i}>{status === 'won' && i === remaining.length - 1 ? 'solved' : count}</li>
            ))}
          </ol>
        </div>
      )}

      <button type="button" className="next-button" onClick={onNext}>
        Next word
      </button>
    </div>
  )
}
