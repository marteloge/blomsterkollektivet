import Bunn from "@modules/bk/felles/bunn"
import { CSSProperties, ReactNode } from "react"

// BUNNEN på forsiden og siden for bønder: blomsterengen langs bunnen, med det siste innholdet og bunnteksten i åpningen
// mellom tegningene. Engen er enkeltblomstene fra Martes tegninger, høyest ytterst og lavere inn mot midten.
// --x er avstanden fra venstre kant (fra høyre for .h), --h er høyden i andel av engen. --xm og --hm gjelder på mobil,
// og .bred vises bare på bred skjerm. .speil snur annenhver så de ikke vender samme vei.
const ENG: [string, CSSProperties][] = [
  ["b-lovemunn", { "--x": "1%", "--h": "100%", "--ar": "52/150", "--xm": "1%", "--hm": "100%", "--i": 0 } as CSSProperties],
  ["b-revebjelle bred speil", { "--x": "10.5%", "--h": "72%", "--ar": "74/150", "--i": 1 } as CSSProperties],
  ["b-kosmos", { "--x": "20%", "--h": "50%", "--ar": "110/150", "--xm": "19%", "--hm": "62%", "--i": 2 } as CSSProperties],
  ["b-skabiosa", { "--x": "30.5%", "--h": "30%", "--ar": "152/150", "--xm": "42%", "--hm": "30%", "--i": 3 } as CSSProperties],
  ["b-valmue h speil", { "--x": "1%", "--h": "84%", "--ar": "98/150", "--xm": "1%", "--hm": "78%", "--i": 0 } as CSSProperties],
  ["b-kosmos-2 h", { "--x": "17.5%", "--h": "50%", "--ar": "116/150", "--xm": "26%", "--hm": "40%", "--i": 1 } as CSSProperties],
  ["b-matrem h bred speil", { "--x": "29.5%", "--h": "28%", "--ar": "158/150", "--i": 2 } as CSSProperties],
]

// children: seksjonene som står over bunnteksten, for eksempel invitasjonen til bønder og nyhetsbrevet.
// Blomstene kommer fram når bunnen kommer til syne (landingskript.tsx setter .inne på #slutt).
export default function Landingsbunn({ children }: { children?: ReactNode }) {
  return (
    <div className="slutt" id="slutt">
      <div className="eng" aria-hidden="true">
        {ENG.map(([klasse, stil]) => (
          <span key={klasse} className={`blomst ${klasse}`} style={stil}></span>
        ))}
      </div>
      {/* data-overgang gir plassen over engen (.slutt > [data-overgang] i blaatrykk.css). Ingenting toner her. */}
      <div data-overgang="">
        {children}
        <Bunn />
      </div>
    </div>
  )
}
