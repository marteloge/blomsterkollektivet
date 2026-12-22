import { useTranslations } from "next-intl"

// De fire delene som kommer i 2027, fra design/blaatrykk/kommer.html. Står på forsiden og på «Om oss».
// Hver <i> er én av Martes tegninger, brukt som maske i styles/kommer.css. Tekstene står under felles.kommer.
const DELER = [
  { nokkel: "plugg", tegning: "t-plugg", antall: 1 },
  { nokkel: "snitt", tegning: "t-snitt", antall: 3 },
  { nokkel: "selvplukk", tegning: "t-selvplukk", antall: 2 },
  { nokkel: "kurs", tegning: "t-kurs", antall: 2 },
] as const

export default function KommerKort() {
  const t = useTranslations("felles.kommer")
  return (
    <ul className="deler">
      {DELER.map((del) => (
        <li key={del.nokkel}>
          <span className={`tegning ${del.tegning}`} aria-hidden="true">
            {Array.from({ length: del.antall }, (_, i) => (
              <i key={i}></i>
            ))}
          </span>
          <div>
            <h3>{t(`${del.nokkel}.navn`)}</h3>
            <p>{t(`${del.nokkel}.tekst`)}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}
