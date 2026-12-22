// STJERNENE i vurderingene: samme form i skjemaet, prøven, innboksen og på siden til bonden.

export const STJERNESTI = "M12 2.9l2.75 5.7 6.25.85-4.55 4.35 1.12 6.2L12 17.05 6.43 20l1.12-6.2L3 9.45l6.25-.85z"

export function Stjerne() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={STJERNESTI} />
    </svg>
  )
}

// Fem stjerner der de n første er fylt, med teksten for skjermlesere («4 av 5 stjerner»).
export function Stjernerad({ antall, etikett, klasse }: { antall: number; etikett: string; klasse: string }) {
  return (
    <span className={klasse} role="img" aria-label={etikett}>
      {[1, 2, 3, 4, 5].map((n) => (
        <i key={n} className={n <= antall ? "pa" : undefined}>
          <Stjerne />
        </i>
      ))}
    </span>
  )
}

// Hake og lås fra skissene.
export function Hake() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  )
}

export function Las() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="5" y="10.5" width="14" height="10" rx="2.5" />
      <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
    </svg>
  )
}
