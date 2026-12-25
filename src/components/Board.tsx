import { useState } from 'react'
import type { CSSProperties } from 'react'
import { markGuess, MAX_GUESSES, WORD_LENGTH } from '../lib/game'

type Props = {
  answer: string
  guesses: string[]
  current: string
  hints: number[]
  playing: boolean
  revealing: boolean
  won: boolean
  shaking: boolean
  onShakeEnd: () => void
}

const COLUMNS = Array.from({ length: WORD_LENGTH }, (_, i) => i)

export function Board(props: Props) {
  const { answer, guesses, current, hints, playing, revealing, won, shaking, onShakeEnd } = props
  // Guesses that were already here when the board opened don't flip again.
  const [settled] = useState(guesses.length)

  return (
    <div className="board-area">
      <div className="board" role="group" aria-label="Guesses">
        {Array.from({ length: MAX_GUESSES }, (_, row) => {
          const guess = guesses[row]
          const isLatest = row === guesses.length - 1

          if (guess) {
            const marks = markGuess(guess, answer)
            const hops = isLatest && won && !revealing
            // A row keeps flipping to the end, even if the next guess is already in.
            const motion = hops ? 'hop' : row >= settled ? 'flip' : ''
            return (
              <div key={row} className="board-row">
                {COLUMNS.map((i) => (
                  <div
                    key={i}
                    className={`tile ${marks[i]} ${motion}`}
                    style={{ '--i': i } as CSSProperties}
                    role="img"
                    aria-label={`${guess[i].toUpperCase()}, ${marks[i]}`}
                  >
                    {guess[i]}
                  </div>
                ))}
              </div>
            )
          }

          const isActive = playing && row === guesses.length
          return (
            <div
              key={row}
              className={`board-row ${isActive && shaking ? 'shake' : ''}`}
              onAnimationEnd={(event) => {
                if (event.animationName === 'shake') onShakeEnd()
              }}
            >
              {COLUMNS.map((i) => {
                const letter = isActive ? current[i] : undefined
                const ghost = isActive && !letter && hints.includes(i) ? answer[i] : undefined
                return (
                  <div
                    key={i}
                    className={`tile ${letter ? 'filled' : ''} ${ghost ? 'ghost' : ''}`}
                    role="img"
                    aria-label={
                      letter?.toUpperCase() ?? (ghost ? `Hint: ${ghost.toUpperCase()}` : 'Empty')
                    }
                  >
                    {letter ?? ghost}
                  </div>
                )
              })}
            </div>
          )
        })}
      </div>
    </div>
  )
}
