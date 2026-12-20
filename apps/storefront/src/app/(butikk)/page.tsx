import { hentDroppliste } from "@lib/bk/api"
import { absolutt, NETTSTED } from "@lib/bk/nettsted"
import StrukturertData from "@modules/bk/bibliotek/strukturert-data"
import Bunn, { EPOST } from "@modules/bk/felles/bunn"
import Hode from "@modules/bk/felles/hode"
import KommerKort from "@modules/bk/felles/kommer-kort"
import Droppliste from "@modules/bk/forside/droppliste"
import Forsideskript from "@modules/bk/forside/forsideskript"
import Nyhetsbrev from "@modules/bk/forside/nyhetsbrev"
import Link from "next/link"
import { CSSProperties } from "react"
import "styles/kommer.css"

// Forsiden, fra design/blaatrykk/index.html. Klasser, id-er og data-attributter er de samme som i skissen, så stilarket gjelder uendret.
// Tegningene er Martes. Pluggbildene er laget i ChatGPT.

// Rotstrekene i den første pluggen. Skriptet tegner dem én og én med stroke-dashoffset.
const ROTTER = [
  "M113 301 C108 332 79 319 76 347 S48 360 40 379",
  "M76 348 Q64 346 60 336",
  "M93 325 Q86 322 82 313",
  "M172 303 C182 326 203 322 202 343 S228 365 224 380",
  "M202 341 Q218 341 222 330",
  "M191 325 Q201 323 203 314",
  "M128 365 Q147 380 141 406",
  "M141 393 Q153 398 160 393",
  "M-40 271 Q-26 317 50 308",
  "M34 299 L52 308 38 320",
]

// Engen langs bunnen: --x er avstanden fra venstre kant (fra høyre for .h), --h er høyden i andel av engen.
// --xm og --hm gjelder på mobil, og .bred vises bare på bred skjerm. .speil snur annenhver så de ikke vender samme vei.
const ENG: [string, CSSProperties][] = [
  ["b-lovemunn", { "--x": "1%", "--h": "100%", "--ar": "52/150", "--xm": "1%", "--hm": "100%", "--i": 0 } as CSSProperties],
  ["b-revebjelle bred speil", { "--x": "10.5%", "--h": "72%", "--ar": "74/150", "--i": 1 } as CSSProperties],
  ["b-kosmos", { "--x": "20%", "--h": "50%", "--ar": "110/150", "--xm": "19%", "--hm": "62%", "--i": 2 } as CSSProperties],
  ["b-skabiosa", { "--x": "30.5%", "--h": "30%", "--ar": "152/150", "--xm": "42%", "--hm": "30%", "--i": 3 } as CSSProperties],
  ["b-valmue h speil", { "--x": "1%", "--h": "84%", "--ar": "98/150", "--xm": "1%", "--hm": "78%", "--i": 0 } as CSSProperties],
  ["b-kosmos-2 h", { "--x": "17.5%", "--h": "50%", "--ar": "116/150", "--xm": "26%", "--hm": "40%", "--i": 1 } as CSSProperties],
  ["b-matrem h bred speil", { "--x": "29.5%", "--h": "28%", "--ar": "158/150", "--i": 2 } as CSSProperties],
]

// Nettstedet og hvem som står bak, for søkemotorene. Bare det vi vet: navnet, adressen og e-posten.
const NETTSTEDET = {
  "@type": "WebSite",
  name: NETTSTED,
  url: absolutt("/"),
  potentialAction: {
    "@type": "SearchAction",
    target: { "@type": "EntryPoint", urlTemplate: `${absolutt("/blomst")}?q={search_term_string}` },
    "query-input": "required name=search_term_string",
  },
}

const ORGANISASJONEN = { "@type": "Organization", name: NETTSTED, url: absolutt("/"), email: EPOST }

export default async function Forside() {
  const dropp = await hentDroppliste()
  return (
    <>
      {/* Klassen .js på <html> slår på inntoningene i stilarket. Den settes i app/(butikk)/layout.tsx. */}
      <div className="toppen" id="toppen">
        <div className="fast" id="fast">
          <div className="lag" aria-hidden="true">
            <div className="stykke venstre">
              <span className="blomst b-blad-1"></span>
              <span className="blomst b-kosmos"></span>
              <span className="blomst b-blad-2"></span>
              <span className="blomst b-knopp"></span>
              <span className="blomst b-skabiosa"></span>
            </div>
            <div className="stykke topp">
              <span className="blomst b-erteblomst"></span>
            </div>
            <div className="stykke hoyre">
              <span className="blomst b-revebjelle"></span>
              <span className="blomst b-valmue"></span>
              <span className="blomst b-kosmos-2"></span>
              <span className="blomst b-saks"></span>
            </div>
            {/* Vises bare på smale, høye skjermer, der feltet over de to stykkene ellers står tomt (se blaatrykk.css). */}
            <div className="stykke hoyt">
              <span className="blomst b-georgine-hode"></span>
              <span className="blomst b-ranunkel"></span>
              <span className="blomst b-tulipan"></span>
              <span className="blomst b-pion feltet"></span>
              <span className="blomst b-ranunkel-hode feltet"></span>
              <span className="blomst b-aster-hode svaert"></span>
            </div>
          </div>
          <Hode forside />
          <section className="midt">
            <div>
              <h1>Planter og blomster fra blomsterbønder</h1>
              <p>
                En felles nettbutikk der blomsterbønder selger pluggplanter og blomster til hager i hele Norge, store som
                små.
              </p>
              <div className="valg">
                <a className="knapp" href="#dropp" data-hopp="">
                  Se åpne dropp
                </a>
                <a className="lenke" href="#plugg">
                  Hva er en plugg?
                </a>
              </div>
            </div>
          </section>
        </div>
      </div>

      <main>
        <section className="plugg" id="plugg" aria-label="Om pluggplanter">
          <div className="scene" data-overgang="sent">
            <ol className="pluggrad" id="pluggrad">
              <li>
                <figure className="motiv">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className="foto" src="/blaatrykk/plugg/01.webp" alt="Liten plugg med synlige røtter under jordklumpen" />
                  <span className="strek"></span>
                  <svg
                    className="dekor"
                    aria-hidden="true"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 440 440"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.85"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <g transform="translate(70 12)">
                      {ROTTER.map((d) => (
                        <path key={d} pathLength={1} strokeDasharray="1 1" d={d} />
                      ))}
                    </g>
                  </svg>
                </figure>
                <b>En ung plante med egen rotklump</b>
                <span>Det er en plugg. Bonden har drevet den frem i brett.</span>
              </li>
              <li>
                <figure className="motiv">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className="foto" src="/blaatrykk/plugg/02.webp" alt="Plugg med brede blader over en tegnet plantegrop" />
                  <span className="strek"></span>
                  <svg
                    className="dekor"
                    aria-hidden="true"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 440 440"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <g id="spade">
                      <path d="M310 330 Q312 312 341 275 C347 267 352 280 360 275 L371 258 Q369 254 375 249 C383 239 394 207 407 203 C418 199 429 208 424 220 C419 232 398 241 390 255 Q390 265 383 266 L374 281 Q370 288 384 291 Q392 293 386 300 L365 320" />
                      <path
                        d="M371 258 Q379 257 383 266 M374 251 Q384 249 390 258 M409 215 c5 -8 12 -2 5 3 c-4 3 -8 0 -5 -3Z"
                        strokeWidth="2.3"
                      />
                      <path
                        fill="currentColor"
                        stroke="none"
                        d="M391 239 Q413 225 420 212 Q419 224 391 239 M355 280 Q337 305 326 314 Q346 288 348 283Z M366 286 Q351 295 340 314 Q354 301 366 286 M376 296 Q372 305 360 312Z M371 260 Q357 283 354 287 Q364 280 371 260"
                      />
                    </g>
                    <g id="jord">
                      <path d="M12 339 Q28 337 40 338 Q44 331 55 333 C58 323 68 321 75 325 Q80 312 93 317 C103 302 119 315 120 323 Q133 320 138 335 Q145 335 149 352 C158 388 164 395 210 397 C264 401 282 390 290 360 Q294 334 307 334 Q317 325 329 328 C331 318 339 315 348 319 C352 307 367 309 372 322 Q384 321 390 332 Q400 329 405 337 Q414 338 429 338" />
                      <path
                        strokeWidth="2.1"
                        d="M75 325 Q82 328 83 332 M93 317 Q98 318 99 322 M348 319 Q352 321 353 324 M358 333 q8 -10 16 0Z M100 336 q9 -13 18 -1Z M58 346 q4 -7 9 0 Z M308 351 q5 -8 10 -1Z"
                      />
                      <path
                        stroke="none"
                        fill="currentColor"
                        d="M12 339 Q46 336 72 339 Q32 341 12 339 M127 339 Q145 337 145 354 Q138 340 127 339 M140 359 Q145 377 158 389 Q142 379 140 359 M158 395 Q171 406 205 405 Q177 402 158 395 M231 407 Q263 401 277 395 Q267 405 231 407 M287 385 Q299 372 301 352 Q304 374 287 385 M373 339 Q393 334 423 338Z M86 359 q7 -6 11 1 q-8 3 -11 -1 M329 367 q4 -8 9 -4 q-1 4 -9 4 M377 349 q3 -5 7 0Z"
                      />
                    </g>
                  </svg>
                </figure>
                <b>Rett i jorda</b>
                <span>Du får den i posten og planter den ut når frosten er over.</span>
              </li>
              <li>
                <figure className="motiv">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className="foto" src="/blaatrykk/plugg/03.webp" alt="Grønn plugg omgitt av små tegnede blomster" />
                  <span className="strek"></span>
                  <span className="blom blom-1"></span>
                  <span className="blom blom-2"></span>
                  <span className="blom blom-3"></span>
                </figure>
                <b>Blomstrer tidligere</b>
                <span>Planten har flere ukers forsprang på frø som sås ute.</span>
              </li>
            </ol>
            <a className="knapp" href="#dropp">
              Se kommende dropp
            </a>
          </div>
        </section>

        <section className="dropp" id="dropp">
          <div className="bredde" data-overgang="">
            <h2>Åpne og kommende dropp</h2>
            <p>
              Et dropp er et parti planter fra én bonde. Du forhåndsbestiller, og alt du bestiller i et dropp, sendes i
              samme forsendelse.
            </p>
            <Droppliste dropp={dropp} />
            <div className="varsle" data-vis="">
              <p>
                Vil du vite når neste dropp åpner?{" "}
                <a className="lenke" href="#nyhetsbrev">
                  Meld deg på nyhetsbrevet
                </a>
              </p>
            </div>
          </div>
        </section>

        <section className="kommer bredde" id="kommer">
          <h2 data-vis="">Alt på ett sted</h2>
          <p className="under" data-vis="" style={{ "--i": 1 } as CSSProperties}>
            Blomsterbøndene selger selv, under sitt eget navn. Alt kommer i løpet av 2027.
          </p>
          <KommerKort />
          <p className="mer">
            <Link className="lenke" href="/om-oss">
              Les mer om oss
            </Link>
          </p>
        </section>
      </main>

      <div className="slutt" id="slutt">
        {/* Blomstereng langs bunnen av siden: enkeltblomstene fra tegningene, høyest ytterst og lavere inn mot midten, der bunnteksten står. */}
        <div className="eng" aria-hidden="true">
          {ENG.map(([klasse, stil]) => (
            <span key={klasse} className={`blomst ${klasse}`} style={stil}></span>
          ))}
        </div>
        <div data-overgang="">
          <section className="bredde tekst">
            <h2 data-vis="">Er du blomsterbonde og vil ha et dropp her?</h2>
            <p data-vis="" style={{ "--i": 1 } as CSSProperties}>
              Blomsterkollektivet er laget for flere enn oss. Droppet står under ditt eget navn.
            </p>
            <a
              className="knapp"
              data-vis=""
              style={{ "--i": 2 } as CSSProperties}
              href={`mailto:${EPOST}?subject=Dropp%20i%20Blomsterkollektivet`}
            >
              Ta kontakt
            </a>
          </section>
          <section className="bredde brev">
            <h2>Få beskjed når noe åpner</h2>
            <Nyhetsbrev />
          </section>
          <Bunn forside />
        </div>
      </div>
      <Forsideskript />
      <StrukturertData data={NETTSTEDET} />
      <StrukturertData data={ORGANISASJONEN} />
    </>
  )
}
