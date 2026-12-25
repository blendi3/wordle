import { useEffect, useRef } from 'react'
import type { MouseEvent, PointerEvent } from 'react'
import type { Mark } from '../lib/game'
import { DeleteIcon } from './icons'

type Props = {
  marks: Record<string, Mark>
  disabled: boolean
  onPress: (key: string) => void
}

const ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm']
const HOLD_MS = 400
const REPEAT_MS = 90

/** Finds the key closest to a touch, so taps on the gaps between keys still count. */
function closestKey(keyboard: HTMLElement, x: number, y: number) {
  let closest: HTMLElement | null = null
  let shortest = Infinity
  for (const key of keyboard.querySelectorAll<HTMLElement>('[data-key]')) {
    const box = key.getBoundingClientRect()
    const distance = Math.hypot(
      Math.max(box.left - x, 0, x - box.right),
      Math.max(box.top - y, 0, y - box.bottom),
    )
    if (distance < shortest) {
      shortest = distance
      closest = key
    }
  }
  return closest
}

export function Keyboard({ marks, disabled, onPress }: Props) {
  const latestPress = useRef(onPress)
  const repeat = useRef<ReturnType<typeof setTimeout>>(undefined)
  const touched = useRef(false)

  useEffect(() => {
    latestPress.current = onPress
  })
  useEffect(() => () => clearTimeout(repeat.current), [])

  function stopRepeat() {
    clearTimeout(repeat.current)
  }

  /** Types the moment a finger lands. Works for several fingers at once, unlike clicks. */
  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return
    const element = closestKey(event.currentTarget, event.clientX, event.clientY)
    const key = element?.dataset.key
    if (!element || !key) return

    touched.current = true
    element.dataset.pressed = ''
    setTimeout(() => delete element.dataset.pressed, 130)
    onPress(key)

    stopRepeat()
    if (key === 'backspace') {
      const again = () => {
        latestPress.current('backspace')
        repeat.current = setTimeout(again, REPEAT_MS)
      }
      repeat.current = setTimeout(again, HOLD_MS)
    }
  }

  /** Only for screen readers and Tab + Enter: touches were already handled above. */
  function onClick(event: MouseEvent<HTMLDivElement>) {
    const wasTouch = touched.current && event.detail !== 0
    touched.current = false
    if (wasTouch) return
    const key = (event.target as Element).closest<HTMLElement>('[data-key]')?.dataset.key
    if (key) onPress(key)
  }

  return (
    <div
      className="keyboard"
      role="group"
      aria-label="Keyboard"
      inert={disabled}
      onPointerDown={onPointerDown}
      onPointerUp={stopRepeat}
      onPointerCancel={stopRepeat}
      onPointerLeave={stopRepeat}
      onClick={onClick}
      onContextMenu={(event) => event.preventDefault()}
    >
      {ROWS.map((row, index) => (
        <div key={row} className="key-row">
          {index === 1 && <span className="key-gap" />}
          {index === 2 && (
            <button type="button" className="key key-wide" data-key="enter">
              Enter
            </button>
          )}
          {[...row].map((letter) => (
            <button
              key={letter}
              type="button"
              className={`key key-letter ${marks[letter] ?? ''}`}
              data-key={letter}
              aria-label={marks[letter] ? `${letter}, ${marks[letter]}` : letter}
            >
              {letter}
            </button>
          ))}
          {index === 1 && <span className="key-gap" />}
          {index === 2 && (
            <button
              type="button"
              className="key key-wide"
              data-key="backspace"
              aria-label="Delete"
            >
              <DeleteIcon />
            </button>
          )}
        </div>
      ))}
    </div>
  )
}
