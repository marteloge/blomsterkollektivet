// De fire delene som kommer i 2027, fra design/blaatrykk/kommer.html. Står på forsiden og på «Om oss».
// Hver <i> er én av Martes tegninger, brukt som maske i styles/kommer.css.
const DELER: { navn: string; tekst: string; tegning: string; antall: number }[] = [
  {
    navn: "Pluggplanter",
    tekst: "Unge planter med egen rotklump, klare til å plantes ut. Du bestiller i et dropp og får dem i posten.",
    tegning: "t-plugg",
    antall: 1,
  },
  { navn: "Snittblomster", tekst: "Blomster i sesong, dyrket av bonden som selger dem.", tegning: "t-snitt", antall: 3 },
  {
    navn: "Selvplukk",
    tekst: "Plukk buketten selv ute på åkeren. Bonden legger ut tidene, og du melder deg på.",
    tegning: "t-selvplukk",
    antall: 2,
  },
  { navn: "Kurs", tekst: "Lær av dem som dyrker blomstene.", tegning: "t-kurs", antall: 2 },
]

export default function KommerKort() {
  return (
    <ul className="deler">
      {DELER.map((del) => (
        <li key={del.navn}>
          <span className={`tegning ${del.tegning}`} aria-hidden="true">
            {Array.from({ length: del.antall }, (_, i) => (
              <i key={i}></i>
            ))}
          </span>
          <div>
            <h3>{del.navn}</h3>
            <p>{del.tekst}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}
