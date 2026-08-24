import type { ThemePreference } from '../hooks/useTheme'

const NEXT_LABEL: Record<ThemePreference, string> = {
  light: 'Switch to dark theme',
  dark: 'Match system theme',
  system: 'Switch to light theme',
}

const TITLE: Record<ThemePreference, string> = {
  light: 'Theme: light',
  dark: 'Theme: dark',
  system: 'Theme: system',
}

function Icon({ preference }: { preference: ThemePreference }) {
  if (preference === 'light') {
    return (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" aria-hidden>
        <circle cx="12" cy="12" r="4.2" fill="currentColor" />
        <path
          d="M12 2.8v2.2M12 19v2.2M4.4 4.4l1.6 1.6M18 18l1.6 1.6M2.8 12h2.2M19 12h2.2M4.4 19.6L6 18M18 6l1.6-1.6"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    )
  }

  if (preference === 'dark') {
    return (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
        <path d="M20.4 14.6A8.6 8.6 0 0 1 9.4 3.6a8.6 8.6 0 1 0 11 11Z" />
      </svg>
    )
  }

  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="2.8" y="4.5" width="18.4" height="12.5" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <path d="M8.5 20.2h7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

/**
 * Cycles light -> dark -> system. Three states need three stops, and a single
 * button keeps the header uncluttered on a phone.
 */
export function ThemeToggle({
  preference,
  onCycle,
}: {
  preference: ThemePreference
  onCycle: () => void
}) {
  return (
    <button
      type="button"
      onClick={onCycle}
      title={TITLE[preference]}
      aria-label={NEXT_LABEL[preference]}
      className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-slate-300 hover:text-slate-900 focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:border-slate-700 dark:hover:text-slate-100"
    >
      <Icon preference={preference} />
    </button>
  )
}
