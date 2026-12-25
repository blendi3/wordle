import type { Settings } from '../lib/storage'
import { Dialog } from './Dialog'

type Props = {
  settings: Settings
  onChange: (changes: Partial<Settings>) => void
  onClose: () => void
}

export function SettingsDialog({ settings, onChange, onClose }: Props) {
  return (
    <Dialog title="Settings" onClose={onClose}>
      <div className="mt-4 divide-y divide-(--line)">
        <Toggle
          label="Sound"
          description="Soft tones, plus vibration on Android."
          checked={settings.sound}
          onChange={(sound) => onChange({ sound })}
        />
        <Toggle
          label="High contrast colors"
          description="Orange and blue instead of green and yellow."
          checked={settings.highContrast}
          onChange={(highContrast) => onChange({ highContrast })}
        />
      </div>
      <p className="mt-2 text-sm text-(--muted)">
        Version from{' '}
        {new Date(__BUILT_AT__).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}
      </p>
    </Dialog>
  )
}

type ToggleProps = {
  label: string
  description: string
  checked: boolean
  onChange: (checked: boolean) => void
}

function Toggle({ label, description, checked, onChange }: ToggleProps) {
  return (
    <label className="flex items-center justify-between gap-6 py-4">
      <span>
        <span className="block font-bold">{label}</span>
        <span className="block text-(--muted)">{description}</span>
      </span>
      <input
        type="checkbox"
        role="switch"
        className="switch"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
    </label>
  )
}
