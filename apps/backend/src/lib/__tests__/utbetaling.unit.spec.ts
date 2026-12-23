/// <reference types="jest" />
import Stripe from "stripe"
import {
  belopForBetaling,
  kjorUtbetaling,
  klarEtterMedusa,
  kontostatus,
  kontoStatus,
  kontoutskrift,
  kravFra,
  LAS_LEVETID_MS,
  META,
  organisasjonsnummer,
  TAPT_TVIST,
  telefonE164,
  type Stripetall,
  type Utbetalingskjoring,
  type Utbetalingsordre,
  velgOrdre,
  vurderTvister,
} from "../utbetaling"

// Utbetalingen til bonden (modellen punkt 3). Tallene er målt i sandboxen 2026-12-23: 3 plugger til 111 kr og frakt
// 99 kr er 21000 øre. Andelen vår er 444, Stripes gebyr 704 og mva på det 176, så nettoen er 19676. Delrefusjonen på
// 3700 ga 78 av andelen tilbake.

describe("belopForBetaling", () => {
  it("er nettoen når ingenting er refundert", () => {
    expect(belopForBetaling({ netto: 19676, refusjoner: [], andel_tilbake: 0 })).toBe(19676)
  })

  it("trekker refusjonen og legger til andelen som gikk tilbake", () => {
    // 196,76 kr - 37 kr + 0,78 kr = 160,54 kr. Stripes gebyr kommer ikke tilbake.
    expect(belopForBetaling({ netto: 19676, refusjoner: [-3700], andel_tilbake: 78 })).toBe(16054)
  })

  it("blir under null når alt er refundert, fordi gebyret ikke kommer tilbake", () => {
    expect(belopForBetaling({ netto: 19676, refusjoner: [-3700, -17300], andel_tilbake: 444 })).toBe(-880)
  })
})

const dag = (n: number) => new Date(Date.UTC(2027, 3, n))

describe("velgOrdre", () => {
  it("tar alle når saldoen holder", () => {
    const valgt = velgOrdre(
      [
        { id: "b", belop: 16054, betalt_at: dag(2) },
        { id: "a", belop: 19676, betalt_at: dag(1) },
      ],
      50000,
      2000
    )
    expect(valgt).toEqual({ ordre: [expect.objectContaining({ id: "a" }), expect.objectContaining({ id: "b" })], sum: 35730 })
  })

  it("betaler aldri ut mer enn saldoen, og lar ingen nyere gå foran en eldre", () => {
    const valgt = velgOrdre(
      [
        { id: "a", belop: 19676, betalt_at: dag(1) },
        { id: "b", belop: 30000, betalt_at: dag(2) },
        { id: "c", belop: 100, betalt_at: dag(3) },
      ],
      25000,
      2000
    )
    expect(valgt?.ordre.map((o) => o.id)).toEqual(["a"])
    expect(valgt?.sum).toBe(19676)
  })

  it("venter når summen er under Stripes minstebeløp", () => {
    expect(velgOrdre([{ id: "a", belop: 1999, betalt_at: dag(1) }], 50000, 2000)).toBeNull()
  })

  it("hopper over ordre som ikke gir noe", () => {
    const valgt = velgOrdre(
      [
        { id: "a", belop: -880, betalt_at: dag(1) },
        { id: "b", belop: 19676, betalt_at: dag(2) },
      ],
      19676,
      2000
    )
    expect(valgt?.ordre.map((o) => o.id)).toEqual(["b"])
  })
})

describe("klarEtterMedusa", () => {
  const na = new Date("2027-07-01T12:00:00Z")
  it("er klar når bestillingen er sendt", () => {
    expect(klarEtterMedusa("sendt", new Date("2027-06-30T12:00:00Z"), na)).toBe("sendt")
  })
  it("venter når den ikke er sendt og betalingen er yngre enn 85 dager", () => {
    expect(klarEtterMedusa("pakket", new Date("2027-04-08T12:00:00Z"), na)).toBeNull()
  })
  it("betaler ut uten sending når betalingen er 85 dager gammel", () => {
    expect(klarEtterMedusa("betalt", new Date("2027-04-07T12:00:00Z"), na)).toBe("uten_sending")
  })
  it("betaler aldri ut en refundert bestilling", () => {
    expect(klarEtterMedusa("refundert", new Date("2027-01-01T12:00:00Z"), na)).toBeNull()
  })
})

describe("kontoen hos Stripe", () => {
  it("lager teksten på kontoutskriften av merket", () => {
    expect(kontoutskrift("Blom i Vase")).toBe("BLOM I VASE")
    expect(kontoutskrift("Testgården")).toBe("TESTGARDEN")
    expect(kontoutskrift("Blomster i Byen og Søstrene Ærlig")).toBe("BLOMSTER I BYEN OG SOS")
    expect(kontoutskrift("Øy")).toBeNull()
  })

  it("skriver telefonnummeret med landkode, eller lar det være", () => {
    expect(telefonE164("912 34 567", "NO")).toBe("+4791234567")
    expect(telefonE164("+47 912 34 567", "NO")).toBe("+4791234567")
    expect(telefonE164("070-123 45 67", "SE")).toBe("+46701234567")
    expect(telefonE164("ring meg", "NO")).toBeNull()
  })

  it("sender organisasjonsnummeret bare når formen stemmer", () => {
    expect(organisasjonsnummer("931 647 725", "NO")).toEqual({ type: "no_orgnr", value: "931647725" })
    expect(organisasjonsnummer("12345", "NO")).toBeNull()
  })

  it("sorterer det Stripe mangler i deler hun kjenner igjen", () => {
    const krav = kravFra([
      { awaiting_action_from: "user", description: "representative.address.city", minimum_deadline: { status: "past_due" } },
      { awaiting_action_from: "user", description: "external_account", minimum_deadline: { status: "currently_due" } },
      { awaiting_action_from: "user", description: "identity.attestations.terms_of_service.account.ip", minimum_deadline: { status: "past_due" } },
      { awaiting_action_from: "user", description: "defaults.profile.product_description", minimum_deadline: { status: "eventually_due" } },
    ])
    expect(krav).toEqual({ deler: ["person", "bank", "vilkar"], feil: [], venter_pa_stripe: false })
  })

  it("gir tilstanden siden viser", () => {
    const tom = { stripe_konto: null, betaling_klar: false, utbetaling_klar: false, stripe_krav: null }
    expect(kontostatus(tom)).toBe("ikke_koblet")
    expect(kontostatus({ ...tom, stripe_konto: "acct_1", stripe_krav: { deler: ["bank"], feil: [], venter_pa_stripe: false } })).toBe("pabegynt")
    expect(kontostatus({ ...tom, stripe_konto: "acct_1", stripe_krav: { deler: [], feil: [], venter_pa_stripe: true } })).toBe("venter")
    expect(kontostatus({ ...tom, stripe_konto: "acct_1", betaling_klar: true, utbetaling_klar: true })).toBe("klar")
  })
})

describe("kontoStatus", () => {
  const aktiv = {
    configuration: {
      merchant: { capabilities: { card_payments: { status: "active" }, stripe_balance: { payouts: { status: "active" } } } },
    },
    requirements: { entries: [] },
  } as unknown as Parameters<typeof kontoStatus>[0]

  it("er aldri klar før manuell utbetaling er bekreftet, selv om Stripe sier at kontoen er aktiv", () => {
    expect(kontoStatus(aktiv, false)).toMatchObject({ betaling_klar: false, utbetaling_klar: false })
    expect(kontoStatus(aktiv, true)).toMatchObject({ betaling_klar: true, utbetaling_klar: true })
  })
})

describe("tvist", () => {
  it("holder ordren mens tvisten pågår", () => {
    expect(vurderTvister([{ status: "needs_response", netto: -22500 }])).toEqual({ pagar: true, tapt: false, netto: -22500 })
    expect(vurderTvister([{ status: "warning_under_review", netto: 0 }]).pagar).toBe(true)
  })

  it("betaler ut når tvisten er vunnet, med det Stripe flyttet frem og tilbake", () => {
    // Beløpet og gebyret ble trukket (-21000 og -2500), og beløpet kom tilbake (+21000). Gebyret kom ikke tilbake.
    const tvist = vurderTvister([{ status: "won", netto: -2500 }])
    expect(tvist).toEqual({ pagar: false, tapt: false, netto: -2500 })
    expect(belopForBetaling({ netto: 19676, refusjoner: [], andel_tilbake: 0, tvister: tvist.netto })).toBe(17176)
  })

  it("betaler aldri ut når tvisten er tapt", () => {
    expect(vurderTvister([{ status: "lost", netto: -23500 }]).tapt).toBe(true)
  })
})

// EN KJØRING, med Medusa og Stripe i minnet. Klokka står stille til testen flytter den.
const START = Date.UTC(2027, 3, 20, 6, 0)
const ordre = (n: number): Utbetalingsordre => ({
  id: `order_${n}`,
  nummer: n,
  status: "sendt",
  metadata: {},
  betaling: `pi_${n}`,
  betalt_at: new Date(START - n * 60_000),
  dropp: "Scoop",
})

function lager(antall: number, tall: Stripetall = { klar: true, tapt: false, belop: 19676, valuta: "nok" }) {
  const alle = Array.from({ length: antall }, (_, i) => ordre(i + 1))
  const meta = new Map<string, Record<string, unknown>>(alle.map((o) => [o.id, {}]))
  const utbetalinger: { id: string; amount: number; created: number; nokkel: string; ordre: number[] }[] = []
  const lesninger: string[] = []
  let nr = 0
  const klokke = { na: START }
  const kjoring = (over: Partial<Utbetalingskjoring> = {}): Utbetalingskjoring => ({
    klar: true,
    na: () => klokke.na,
    nyNokkel: () => `utb_${++nr}`,
    lesOrdre: async () => alle.map((o) => ({ ...o, metadata: { ...meta.get(o.id) } })),
    lesMetadata: async (ider) => new Map(ider.map((id) => [id, { ...meta.get(id) }])),
    skriv: async (felt) => {
      for (const [id, f] of felt) {
        meta.set(id, { ...meta.get(id), ...f })
      }
    },
    lesTall: async (betaling) => {
      lesninger.push(betaling)
      return tall
    },
    tilgjengelig: async () => 10_000_000,
    finnUtbetaling: async (nokkel) => utbetalinger.find((u) => u.nokkel === nokkel) ?? null,
    lagUtbetaling: async ({ belop, nokkel, ordre }) => {
      const u = { id: `po_${utbetalinger.length + 1}`, amount: belop, created: klokke.na / 1000, nokkel, ordre }
      utbetalinger.push(u)
      return u
    },
    ...over,
  })
  // Utbetalingen hver ordre står i, etter id-en på ordren.
  const utbetaltI = () => alle.map((o) => meta.get(o.id)?.[META.id] ?? null)
  return { alle, meta, utbetalinger, lesninger, kjoring, klokke, utbetaltI }
}

describe("kjorUtbetaling", () => {
  it("to kjøringer som overlapper, betaler ikke ut samme ordre", async () => {
    const l = lager(3)
    // Kjøring A står fast midt i lesingen hos Stripe (låsen kan ha gått ut).
    let slipp!: () => void
    const fast = new Promise<void>((r) => (slipp = r))
    let iGang!: () => void
    const startet = new Promise<void>((r) => (iGang = r))
    const a = kjorUtbetaling(
      l.kjoring({
        lesTall: async () => {
          iGang()
          await fast
          return { klar: true, tapt: false, belop: 19676, valuta: "nok" }
        },
      })
    )
    await startet
    // Kjøring B leste ordrene før A merket dem, og kommer inn mens A står fast.
    const gammel = l.alle.map((o) => ({ ...o, metadata: {} }))
    const b = await kjorUtbetaling(l.kjoring({ lesOrdre: async () => gammel }))
    expect(b.grunn).toBe("ingenting")
    slipp()
    const svarA = await a
    expect(svarA.ordre).toEqual([3, 2, 1])
    expect(l.utbetalinger).toHaveLength(1)
    expect(l.utbetaltI()).toEqual(["po_1", "po_1", "po_1"])
  })

  it("en avvist utbetaling fjerner ikke merkingen fra en som gikk bra", async () => {
    const l = lager(2)
    // Ordre 1 er betalt ut av en annen kjøring.
    l.meta.set("order_1", { [META.nokkel]: "utb_annen", [META.id]: "po_annen", [META.ore]: 19676 })
    const gammel = l.alle.map((o) => ({ ...o, metadata: {} }))
    await expect(
      kjorUtbetaling(
        l.kjoring({
          lesOrdre: async () => gammel,
          lagUtbetaling: async () => {
            throw new Stripe.errors.StripeInvalidRequestError({ message: "Insufficient funds" })
          },
        })
      )
    ).rejects.toThrow("Insufficient funds")
    expect(l.meta.get("order_1")).toMatchObject({ [META.nokkel]: "utb_annen", [META.id]: "po_annen" })
    // Ordre 2 var kjøringens egen, og er fri igjen.
    expect(l.meta.get("order_2")?.[META.nokkel]).toBeNull()
  })

  it("lar merkingen stå når svaret fra Stripe er usikkert, og fullfører den når låsen er gått ut", async () => {
    const l = lager(1)
    await expect(
      kjorUtbetaling(
        l.kjoring({
          lagUtbetaling: async ({ belop, nokkel, ordre }) => {
            // Utbetalingen ble laget, men svaret kom aldri fram.
            l.utbetalinger.push({ id: "po_borte", amount: belop, created: START / 1000, nokkel, ordre })
            throw new Stripe.errors.StripeConnectionError({ message: "socket hang up" })
          },
        })
      )
    ).rejects.toThrow("socket hang up")
    expect(l.meta.get("order_1")?.[META.nokkel]).toBe("utb_1")

    // En kjøring like etter rører den ikke: den første kan holde på.
    l.klokke.na = START + 60_000
    expect((await kjorUtbetaling(l.kjoring())).grunn).toBe("ingenting")
    expect(l.utbetalinger).toHaveLength(1)

    // Når merkingen er eldre enn låsen, slås nøkkelen opp hos Stripe, og id-en skrives.
    l.klokke.na = START + LAS_LEVETID_MS + 1
    const svar = await kjorUtbetaling(l.kjoring())
    expect(svar.fullfort).toEqual(["po_borte"])
    expect(l.utbetalinger).toHaveLength(1)
    expect(l.utbetaltI()).toEqual(["po_borte"])
  })

  it("frigir en gammel merking uten utbetaling, og betaler ut ordren på nytt", async () => {
    const l = lager(1)
    l.meta.set("order_1", { [META.nokkel]: "utb_dod", [META.merket_at]: new Date(START - LAS_LEVETID_MS - 1).toISOString() })
    const svar = await kjorUtbetaling(l.kjoring())
    expect(svar.ordre).toEqual([1])
    expect(l.utbetaltI()).toEqual(["po_1"])
  })

  it("holder en ordre med tvist som pågår, og betaler aldri ut en tapt", async () => {
    const pagar = lager(1, { klar: false, tapt: false, belop: 19676, valuta: "nok" })
    expect((await kjorUtbetaling(pagar.kjoring())).grunn).toBe("ingenting")
    expect(pagar.meta.get("order_1")?.[META.nokkel]).toBeNull()

    const tapt = lager(1, { klar: false, tapt: true, belop: 0, valuta: "nok" })
    await kjorUtbetaling(tapt.kjoring())
    expect(tapt.meta.get("order_1")?.[TAPT_TVIST]).toBeTruthy()
    expect(tapt.utbetalinger).toHaveLength(0)
    // Neste kjøring leser den ikke igjen.
    await kjorUtbetaling(tapt.kjoring())
    expect(tapt.lesninger).toEqual(["pi_1"])
  })
})
