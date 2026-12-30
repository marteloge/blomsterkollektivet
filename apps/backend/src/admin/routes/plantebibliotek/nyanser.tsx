import { Button, Text } from "@medusajs/ui"
import { FARGEGRUPPER, type Fargegruppe } from "./felter"

// NYANSENE en sort kan ha, med fargen til prikken og navnet administrator ser. Samme nøkler og gruppe som NYANSER i
// modules/plantebibliotek/models/felles.ts. Fargene er kopiert fra NYANSER i butikken
// (apps/storefront/src/modules/bk/bibliotek/tekster.ts), navnene fra verdi.nyanse i
// apps/storefront/src/i18n/meldinger/nb/bibliotek.json. Adminappen kan ikke hente fra butikken, så endres
// paletten der, må den følge med her. Rekkefølgen er den samme: gruppe for gruppe, fra lyst til mørkt.

export type Nyanse =
  | "hvit" | "kremhvit" | "champagne"
  | "lysgul" | "gul" | "gyllen"
  | "fersken" | "aprikos" | "oransje" | "korall" | "terrakotta"
  | "lyserosa" | "rosa" | "laks" | "gammelrosa" | "sterkrosa"
  | "rod" | "morkrod" | "burgunder"
  | "lavendel" | "mauve" | "lilla" | "morklilla"
  | "lysebla" | "bla" | "morkbla"
  | "lime" | "gronn"
  | "bronse" | "brun" | "sjokolade"
  | "svart"

export const NYANSER: Record<Nyanse, { gruppe: Fargegruppe; navn: string; hex: string }> = {
  hvit: { gruppe: "hvit", navn: "Hvit", hex: "#FFFFFF" },
  kremhvit: { gruppe: "hvit", navn: "Kremhvit", hex: "#FBF3DC" },
  champagne: { gruppe: "hvit", navn: "Champagne", hex: "#F1DFC0" },
  lysgul: { gruppe: "gul", navn: "Lys gul", hex: "#FBEFA5" },
  gul: { gruppe: "gul", navn: "Gul", hex: "#F2C94C" },
  gyllen: { gruppe: "gul", navn: "Gyllen", hex: "#E3A92B" },
  fersken: { gruppe: "oransje", navn: "Fersken", hex: "#FBD0B2" },
  aprikos: { gruppe: "oransje", navn: "Aprikos", hex: "#F7B77A" },
  oransje: { gruppe: "oransje", navn: "Oransje", hex: "#F2994A" },
  korall: { gruppe: "oransje", navn: "Korall", hex: "#F27E63" },
  terrakotta: { gruppe: "oransje", navn: "Terrakotta", hex: "#C9744F" },
  lyserosa: { gruppe: "rosa", navn: "Lyserosa", hex: "#FBD9E3" },
  rosa: { gruppe: "rosa", navn: "Rosa", hex: "#F4A6C0" },
  laks: { gruppe: "rosa", navn: "Laks", hex: "#F7A58C" },
  gammelrosa: { gruppe: "rosa", navn: "Gammelrosa", hex: "#D4979F" },
  sterkrosa: { gruppe: "rosa", navn: "Sterk rosa", hex: "#E8558F" },
  rod: { gruppe: "rod", navn: "Rød", hex: "#C0392B" },
  morkrod: { gruppe: "rod", navn: "Mørk rød", hex: "#8E1B1F" },
  burgunder: { gruppe: "rod", navn: "Burgunder", hex: "#6D1A2D" },
  lavendel: { gruppe: "lilla", navn: "Lavendel", hex: "#C5B3E6" },
  mauve: { gruppe: "lilla", navn: "Mauve", hex: "#B48CA8" },
  lilla: { gruppe: "lilla", navn: "Lilla", hex: "#8E6BBF" },
  morklilla: { gruppe: "lilla", navn: "Mørk lilla", hex: "#4B2A63" },
  lysebla: { gruppe: "bla", navn: "Lyseblå", hex: "#BCD4F0" },
  bla: { gruppe: "bla", navn: "Blå", hex: "#4A78C2" },
  morkbla: { gruppe: "bla", navn: "Mørk blå", hex: "#263F7A" },
  lime: { gruppe: "gronn", navn: "Limegrønn", hex: "#C5DC7A" },
  gronn: { gruppe: "gronn", navn: "Grønn", hex: "#5C9A5C" },
  bronse: { gruppe: "brun", navn: "Bronse", hex: "#B07A3E" },
  brun: { gruppe: "brun", navn: "Brun", hex: "#8A5A3C" },
  sjokolade: { gruppe: "brun", navn: "Sjokolade", hex: "#4E2E22" },
  svart: { gruppe: "svart", navn: "Svart", hex: "#222222" },
}

const NOKLER = Object.keys(NYANSER) as Nyanse[]
const GRUPPER = Object.keys(FARGEGRUPPER) as Fargegruppe[]

// API-et sender alltid nyanser (de lagrede, eller fargegruppene for en sort som ikke har fått nyanser ennå).
// Det som ikke står i paletten, tas bort, så skjemaet bare sender gyldige nøkler.
export const somNyanser = (nyanser: string[]) => nyanser.filter((n): n is Nyanse => n in NYANSER)

export const nyansenavn = (nyanser: string[]) => somNyanser(nyanser).map((n) => NYANSER[n].navn).join(", ")

// Fargegruppene nyansene gir, slik Medusa regner dem ut når sorten lagres: hver én gang, i nyansenes rekkefølge.
const fargegrupperAv = (nyanser: Nyanse[]) => [...new Set(nyanser.map((n) => NYANSER[n].gruppe))]

function Prikk({ nyanse }: { nyanse: Nyanse }) {
  return (
    <span
      aria-hidden
      className="border-ui-border-strong inline-block h-3 w-3 shrink-0 rounded-full border"
      style={{ backgroundColor: NYANSER[nyanse].hex }}
    />
  )
}

// Nyansene til en sort: de valgte står øverst i rekkefølge, den første er hovedfargen. Under står alle nyansene,
// gruppe for gruppe. Et klikk legger nyansen til sist, eller tar den bort igjen.
export function Nyansevalg({
  id,
  valgt,
  endre,
}: {
  id: string
  valgt: Nyanse[]
  endre: (valgt: Nyanse[]) => void
}) {
  const veksle = (nyanse: Nyanse) =>
    endre(valgt.includes(nyanse) ? valgt.filter((n) => n !== nyanse) : [...valgt, nyanse])

  return (
    <div className="flex flex-col gap-y-2" role="group" aria-labelledby={`${id}-navn`}>
      <Text id={`${id}-navn`} size="small" weight="plus">
        Nyanser
      </Text>
      <Text size="xsmall" className="text-ui-fg-subtle">
        Den første er hovedfargen. Fargegruppene i filteret følger nyansene:{" "}
        {fargegrupperAv(valgt).map((gruppe) => FARGEGRUPPER[gruppe]).join(", ") || "ingen ennå"}.
      </Text>
      {valgt.length > 0 ? (
        <ol className="flex flex-wrap gap-2">
          {valgt.map((nyanse, i) => (
            <li
              key={nyanse}
              className="bg-ui-bg-subtle border-ui-border-base flex items-center gap-x-2 rounded-md border py-1 pl-2"
            >
              <Prikk nyanse={nyanse} />
              <Text size="small">
                {NYANSER[nyanse].navn}
                {i === 0 ? " (hovedfarge)" : ""}
              </Text>
              {i > 0 && (
                <Button
                  size="small"
                  variant="transparent"
                  aria-label={`Gjør til hovedfarge: ${NYANSER[nyanse].navn}`}
                  onClick={() => endre([nyanse, ...valgt.filter((n) => n !== nyanse)])}
                >
                  Gjør til hovedfarge
                </Button>
              )}
              <Button
                size="small"
                variant="transparent"
                aria-label={`Ta bort ${NYANSER[nyanse].navn}`}
                onClick={() => veksle(nyanse)}
              >
                Ta bort
              </Button>
            </li>
          ))}
        </ol>
      ) : (
        <Text size="small" className="text-ui-fg-subtle">
          Ingen nyanser valgt. En sort må ha minst én.
        </Text>
      )}
      <div className="flex flex-col gap-y-1">
        {GRUPPER.map((gruppe) => (
          <div key={gruppe} className="flex flex-wrap items-center gap-2">
            <Text size="xsmall" className="text-ui-fg-subtle w-16 shrink-0">
              {FARGEGRUPPER[gruppe]}
            </Text>
            {NOKLER.filter((nyanse) => NYANSER[nyanse].gruppe === gruppe).map((nyanse) => (
              <Button
                key={nyanse}
                size="small"
                variant={valgt.includes(nyanse) ? "primary" : "secondary"}
                aria-pressed={valgt.includes(nyanse)}
                onClick={() => veksle(nyanse)}
              >
                <Prikk nyanse={nyanse} />
                {NYANSER[nyanse].navn}
              </Button>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
