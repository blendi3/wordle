import { useEffect, useRef } from 'react'
import type { MouseEvent as ClickEvent } from 'react'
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
const MOUSE = -1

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
  const keyboard = useRef<HTMLDivElement>(null)
  const latestPress = useRef(onPress)
  const clicksToSkip = useRef(false)

  useEffect(() => {
    latestPress.current = onPress
  })

  /**
   * Types the moment a finger lands, with any number of fingers down. These are plain
   * listeners because React can't cancel touches, and cancelling them is what stops the
   * phone from pausing to check for a double tap, a scroll or a long press.
   */
  useEffect(() => {
    const element = keyboard.current
    if (!element) return
    const held = new Map<number, HTMLElement>()
    let repeat: ReturnType<typeof setTimeout> | undefined

    const press = (id: number, target: EventTarget | null, x: number, y: number) => {
      const direct = target instanceof Element ? target.closest<HTMLElement>('[data-key]') : null
      const key = direct ?? closestKey(element, x, y)
      if (!key?.dataset.key) return
      held.set(id, key)
      key.dataset.pressed = ''
      latestPress.current(key.dataset.key)

      clearTimeout(repeat)
      if (key.dataset.key === 'backspace') {
        const again = () => {
          latestPress.current('backspace')
          repeat = setTimeout(again, REPEAT_MS)
        }
        repeat = setTimeout(again, HOLD_MS)
      }
    }

    const release = (id: number) => {
      const key = held.get(id)
      if (!key) return
      held.delete(id)
      if (key.dataset.key === 'backspace') clearTimeout(repeat)
      // Stays lit briefly so even the quickest tap is visible.
      setTimeout(() => {
        if (![...held.values()].includes(key)) delete key.dataset.pressed
      }, 70)
    }

    const onTouchStart = (event: TouchEvent) => {
      if (event.cancelable) event.preventDefault()
      for (const touch of event.changedTouches) {
        press(touch.identifier, touch.target, touch.clientX, touch.clientY)
      }
    }
    const onTouchEnd = (event: TouchEvent) => {
      for (const touch of event.changedTouches) release(touch.identifier)
    }
    const onMouseDown = (event: MouseEvent) => {
      if (event.button !== 0) return
      clicksToSkip.current = true
      press(MOUSE, event.target, event.clientX, event.clientY)
    }
    const onMouseUp = () => release(MOUSE)

    element.addEventListener('touchstart', onTouchStart, { passive: false })
    element.addEventListener('touchend', onTouchEnd)
    element.addEventListener('touchcancel', onTouchEnd)
    element.addEventListener('mousedown', onMouseDown)
    window.addEventListener('mouseup', onMouseUp)
    return () => {
      clearTimeout(repeat)
      element.removeEventListener('touchstart', onTouchStart)
      element.removeEventListener('touchend', onTouchEnd)
      element.removeEventListener('touchcancel', onTouchEnd)
      element.removeEventListener('mousedown', onMouseDown)
      window.removeEventListener('mouseup', onMouseUp)
    }
  }, [])

  /** Only for screen readers and Tab + Enter: touch and mouse were already handled above. */
  function onClick(event: ClickEvent<HTMLDivElement>) {
    const alreadyTyped = clicksToSkip.current && event.detail !== 0
    clicksToSkip.current = false
    if (alreadyTyped) return
    const key = (event.target as Element).closest<HTMLElement>('[data-key]')?.dataset.key
    if (key) onPress(key)
  }

  return (
    <div
      ref={keyboard}
      className="keyboard"
      role="group"
      aria-label="Keyboard"
      inert={disabled}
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
