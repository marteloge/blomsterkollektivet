// STEMPELET: et rundt merke med tekst i ring som går sakte rundt, som på bondens side (design/runde13/anbefalt).
// ring er teksten rundt kanten, midt er ordet i midten. id må være unik på siden, for ringen er en sti teksten følger.
// Lange tekster presses sammen så de får plass rundt hele ringen.
export default function Stempel({ id, ring, midt, klasse }: { id: string; ring: string; midt: string; klasse: string }) {
  return (
    <svg className={`stempel ${klasse}`} viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <path id={id} d="M50 50m-37 0a37 37 0 1 1 74 0a37 37 0 1 1-74 0" />
      </defs>
      <circle cx="50" cy="50" r="49" />
      <g className="ringgruppe">
        <text className="ringtekst">
          <textPath href={`#${id}`} textLength="230" lengthAdjust={ring.length > 32 ? "spacingAndGlyphs" : "spacing"}>
            {ring}
          </textPath>
        </text>
      </g>
      <text className="navn" x="50" y="57" textLength={midt.length > 6 ? 62 : undefined} lengthAdjust="spacingAndGlyphs">
        {midt}
      </text>
    </svg>
  )
}
