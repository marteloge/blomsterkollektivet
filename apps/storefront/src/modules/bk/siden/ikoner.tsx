// Ikonene i redigeringen, fra skissen. Alle er pynt ved siden av en tekst eller et navn, så de er skjult for skjermlesere.

const STREK = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const

export const Ikon = {
  handtak: () => (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <circle cx="9" cy="6" r="1.6" />
      <circle cx="15" cy="6" r="1.6" />
      <circle cx="9" cy="12" r="1.6" />
      <circle cx="15" cy="12" r="1.6" />
      <circle cx="9" cy="18" r="1.6" />
      <circle cx="15" cy="18" r="1.6" />
    </svg>
  ),
  las: () => (
    <svg {...STREK}>
      <rect x="5" y="10.5" width="14" height="10" rx="2.5" />
      <path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3" />
    </svg>
  ),
  opp: () => (
    <svg {...STREK} strokeWidth={2}>
      <path d="M12 19V5M6 11l6-6 6 6" />
    </svg>
  ),
  ned: () => (
    <svg {...STREK} strokeWidth={2}>
      <path d="M12 5v14M6 13l6 6 6-6" />
    </svg>
  ),
  blyant: () => (
    <svg {...STREK}>
      <path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4z" />
    </svg>
  ),
  soppel: () => (
    <svg {...STREK}>
      <path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13" />
    </svg>
  ),
  oye: () => (
    <svg {...STREK}>
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ),
  epost: () => (
    <svg {...STREK}>
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="M4 7l8 6 8-6" />
    </svg>
  ),
  sok: () => (
    <svg {...STREK} strokeWidth={2}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16l4.5 4.5" />
    </svg>
  ),
  tilbake: () => (
    <svg {...STREK} strokeWidth={2}>
      <path d="M15 5l-7 7 7 7" />
    </svg>
  ),
  data: () => (
    <svg {...STREK}>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M8 20h8M12 16v4" />
    </svg>
  ),
  mobil: () => (
    <svg {...STREK}>
      <rect x="7" y="2.5" width="10" height="19" rx="2.5" />
      <path d="M11 18.5h2" />
    </svg>
  ),
  ut: () => (
    <svg {...STREK} strokeWidth={2}>
      <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
    </svg>
  ),
  hake: () => (
    <svg {...STREK} strokeWidth={2.4} width={16} height={16}>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  ),
}
