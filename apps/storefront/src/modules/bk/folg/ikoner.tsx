// Ikonene til følg-knappen, innstillingene og avmeldingssiden, tegnet som i skissene (design/blaatrykk/folg.html).

export const Bjelle = () => (
  <svg className="bjelle" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6 10a6 6 0 0 1 12 0c0 5 2 6.5 2 6.5H4S6 15 6 10z" />
    <path d="M10 19.5a2 2 0 0 0 4 0" />
  </svg>
)

export const Hake = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
)

export const Konvolutt = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="6" y="11" width="36" height="26" rx="4" />
    <path d="M7 13l17 13 17-13" />
  </svg>
)

export const Brev = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
    <path d="M3.5 7l8.5 6.5L20.5 7" />
  </svg>
)

export const Pause = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <circle cx="12" cy="12" r="9" />
    <path d="M10 9v6M14 9v6" />
  </svg>
)

export const Las = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
    <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
  </svg>
)

export const Klokke = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 2" />
  </svg>
)

export const Pil = () => (
  <svg viewBox="0 0 32 16" aria-hidden="true">
    <path d="M0 8h30M23 1l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="1.6" />
  </svg>
)

// Valgene på avmeldingssiden.
export const Kalender = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <rect x="3.5" y="5" width="17" height="15.5" rx="3" />
    <path d="M3.5 10h17M8 3v4M16 3v4" />
  </svg>
)

export const Sort = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <circle cx="12" cy="12" r="3" />
    <path d="M12 3.5a3.5 3.5 0 0 1 0 5M12 15.5a3.5 3.5 0 0 1 0 5M3.5 12a3.5 3.5 0 0 1 5 0M15.5 12a3.5 3.5 0 0 1 5 0" />
  </svg>
)

// Merket på bildet etter avmeldingen: kryss, hake eller pause.
export const Merke = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <path className="m-av" d="M7 7l10 10M17 7L7 17" />
    <path className="m-pa" d="M5 12.5l4.5 4.5L19 7.5" />
    <path className="m-pause" d="M9.5 7v10M14.5 7v10" />
  </svg>
)
