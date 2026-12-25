import { useEffect, useEffectEvent, useState } from 'react'
import { Board } from './components/Board'
import { HintIcon, SettingsIcon, SkipIcon, StatsIcon } from './components/icons'
import { Keyboard } from './components/Keyboard'
import { Result } from './components/Result'
import { SettingsDialog } from './components/SettingsDialog'
import { StatsDialog } from './components/StatsDialog'
import { useWordle } from './hooks/useWordle'
import { RULES } from './lib/difficulty'

export default function App() {
  const game = useWordle()
  const [dialog, setDialog] = useState<'stats' | 'settings' | null>(null)
  const playing = game.status === 'playing'

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (dialog || event.ctrlKey || event.metaKey || event.altKey) return
    // Let Enter activate a button the player reached with Tab.
    if (event.key === 'Enter' && event.target instanceof HTMLButtonElement) return
    if (event.key === 'Enter' && event.repeat) return
    game.press(event.key.toLowerCase())
  })

  useEffect(() => {
    const listener = (event: KeyboardEvent) => onKeyDown(event)
    window.addEventListener('keydown', listener)
    return () => window.removeEventListener('keydown', listener)
  }, [])

  return (
    <div
      className="app"
      data-contrast={game.settings.highContrast || undefined}
      // Clicking a button shouldn't steal focus, or Enter would press it again.
      onMouseDown={(event) => {
        if (!dialog) event.preventDefault()
      }}
    >
      <header className="top-bar">
        <div className="flex">
          <button
            type="button"
            className="icon-button relative"
            aria-label={`Hint, ${game.hintsLeft} left`}
            title="Hint"
            disabled={!playing || game.hintsLeft <= 0}
            onClick={game.revealHint}
          >
            <HintIcon />
            {game.hintsLeft > 0 && <span className="hint-count">{game.hintsLeft}</span>}
          </button>
          <button
            type="button"
            className={`icon-button ${game.confirmingSkip ? 'is-confirming' : ''}`}
            aria-label={game.confirmingSkip ? 'Confirm skip' : 'Skip word'}
            title="Skip word"
            disabled={!playing}
            onClick={game.skip}
          >
            <SkipIcon />
          </button>
        </div>
        <div className="text-center">
          <h1 className="text-2xl leading-none font-black">Wordle</h1>
          <p className="text-sm leading-tight font-bold text-(--muted)">
            {RULES[game.difficulty].label}
          </p>
        </div>
        <div className="flex justify-end">
          <button
            type="button"
            className="icon-button"
            aria-label="Stats"
            title="Stats"
            onClick={() => setDialog('stats')}
          >
            <StatsIcon />
          </button>
          <button
            type="button"
            className="icon-button"
            aria-label="Settings"
            title="Settings"
            onClick={() => setDialog('settings')}
          >
            <SettingsIcon />
          </button>
        </div>
      </header>

      <main className="play-area">
        <div className="message" role="status">
          {game.message && <span>{game.message}</span>}
        </div>

        {/* The key gives every word its own board, so old guesses don't animate again. */}
        <Board
          key={`${game.difficulty}-${game.answer}`}
          answer={game.answer}
          guesses={game.guesses}
          current={game.current}
          hints={game.hints}
          playing={playing}
          revealing={game.revealing}
          won={game.status === 'won'}
          shaking={game.shaking}
          onShakeEnd={game.stopShaking}
        />

        <div className={`controls ${game.finished ? 'is-finished' : ''}`}>
          <Keyboard marks={game.keyMarks} disabled={game.finished} onPress={game.press} />
          {game.finished && (
            <Result
              status={game.status}
              answer={game.answer}
              difficulty={game.difficulty}
              guesses={game.guesses}
              onNext={game.newGame}
            />
          )}
        </div>
      </main>

      {dialog === 'stats' && (
        <StatsDialog
          stats={game.stats}
          difficulty={game.difficulty}
          onDifficulty={game.setDifficulty}
          onReset={game.resetStats}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog === 'settings' && (
        <SettingsDialog
          settings={game.settings}
          onChange={game.updateSettings}
          onClose={() => setDialog(null)}
        />
      )}
    </div>
  )
}
