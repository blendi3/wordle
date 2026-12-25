import type { Mark } from '../lib/game'
import { DeleteIcon } from './icons'

type Props = {
  marks: Record<string, Mark>
  disabled: boolean
  onPress: (key: string) => void
}

const ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm']

export function Keyboard({ marks, disabled, onPress }: Props) {
  return (
    <div className="keyboard" role="group" aria-label="Keyboard" inert={disabled}>
      {ROWS.map((row, index) => (
        <div key={row} className="key-row">
          {index === 1 && <span className="key-gap" />}
          {index === 2 && (
            <button type="button" className="key key-wide" onClick={() => onPress('enter')}>
              Enter
            </button>
          )}
          {[...row].map((letter) => (
            <button
              key={letter}
              type="button"
              className={`key ${marks[letter] ?? ''}`}
              aria-label={marks[letter] ? `${letter}, ${marks[letter]}` : letter}
              onClick={() => onPress(letter)}
            >
              {letter}
            </button>
          ))}
          {index === 1 && <span className="key-gap" />}
          {index === 2 && (
            <button
              type="button"
              className="key key-wide"
              aria-label="Delete"
              onClick={() => onPress('backspace')}
            >
              <DeleteIcon />
            </button>
          )}
        </div>
      ))}
    </div>
  )
}
