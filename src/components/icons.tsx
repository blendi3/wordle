import type { ReactNode } from 'react'

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

export const HintIcon = () => (
  <Icon>
    <path d="M9 18h6M10 21h4M8.5 14.5a6 6 0 1 1 7 0c-.6.5-1 1.2-1 2v1.5h-5v-1.5c0-.8-.4-1.5-1-2Z" />
  </Icon>
)

export const SkipIcon = () => (
  <Icon>
    <path d="m6 5 9 7-9 7ZM19 5v14" />
  </Icon>
)

export const StatsIcon = () => (
  <Icon>
    <path d="M5 20v-6M12 20V4M19 20v-10" />
  </Icon>
)

export const SettingsIcon = () => (
  <Icon>
    <path d="M4 7h9M19 7h1M4 17h1M11 17h9" />
    <circle cx="16" cy="7" r="3" />
    <circle cx="8" cy="17" r="3" />
  </Icon>
)

export const DeleteIcon = () => (
  <Icon>
    <path d="M9 5h11a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H9l-6-7ZM12 9.5l5 5M17 9.5l-5 5" />
  </Icon>
)

export const CloseIcon = () => (
  <Icon>
    <path d="m6 6 12 12M18 6 6 18" />
  </Icon>
)
