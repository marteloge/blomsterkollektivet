import Pluggskript from "@modules/bk/alledropp/pluggskript"
import { useTranslations } from "next-intl"

// PLUGGENE: Martes animerte plugger, flyttet fra forsiden (design/blaatrykk/index.html) hit uten endringer.
// Overskriften «Hva er en plugg?» og hva et dropp er, står over dem (design/runde17/dropp-ny.html). Den flytende
// knappen og lenken i filterlinjen på «Alle dropp» går hit (#plugg).
// Tre plugger som går fra blå strektegning til foto mens man ruller. Røttene tegnes, spaden graver, og tre blomster åpner seg.
// Stilen står i blaatrykk.css (.plugg, .scene, .pluggrad, .motiv …), bevegelsen i pluggskript.tsx.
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

export default function Pluggene() {
  const t = useTranslations("dropp.plugg")
  return (
    <section className="plugg" id="plugg" aria-labelledby="plugg-tittel">
      <div className="scene">
        <header className="pluggtopp">
          <h2 id="plugg-tittel">{t("omrade")}</h2>
          <p>{t("ingress")}</p>
        </header>
        <ol className="pluggrad" id="pluggrad">
          <li>
            <figure className="motiv">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="foto" src="/blaatrykk/plugg/01.webp" alt={t("en.alt")} />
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
            <b>{t("en.tittel")}</b>
            <span>{t("en.tekst")}</span>
          </li>
          <li>
            <figure className="motiv">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="foto" src="/blaatrykk/plugg/02.webp" alt={t("to.alt")} />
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
            <b>{t("to.tittel")}</b>
            <span>{t("to.tekst")}</span>
          </li>
          <li>
            <figure className="motiv">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="foto" src="/blaatrykk/plugg/03.webp" alt={t("tre.alt")} />
              <span className="strek"></span>
              <span className="blom blom-1"></span>
              <span className="blom blom-2"></span>
              <span className="blom blom-3"></span>
            </figure>
            <b>{t("tre.tittel")}</b>
            <span>{t("tre.tekst")}</span>
          </li>
        </ol>
      </div>
      <Pluggskript />
    </section>
  )
}
