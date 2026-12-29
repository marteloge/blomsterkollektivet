// FORDELINGEN AV SALGET I ET DROPP mellom hovedbonden og medbøndene. Her regnes det bare, uten Medusa: grunnlaget
// leses i src/workflows/dropp/fordeling.ts.
//
//   Nøkkelen:   hver sort i droppet har én eier, eller er felles (src/modules/dropp/models/droppvare.ts).
//               En medbonde som har lagt inn sorten, får hele salget av den. En felles sort deles etter medbøndenes
//               prosent, og hovedbonden har resten. Alt annet er hovedbondens. Prosenten endrer seg ikke når lageret
//               gjør det, så plugger som dør, flytter ikke på delingen.
//   Omsetningen: det kundene betalte for sortens linjer, etter rabatt og med mva, uten frakt, i alle bestillinger
//               som ikke er refundert. En ferdig pakke deles først på sortene etter antall plugger av hver.
//   Øre:        alt regnes i hele øre. Det som ikke går opp, gis til dem med størst rest (største rest), så
//               bøndenes beløp for en sort alltid blir nøyaktig sortens omsetning.
//   Delvis refusjon: en refusjon er et beløp på betalingen, ikke på en linje, så den kan ikke føres på en sort.
//               Den står som egen post (delvis_refundert) og trekkes ikke fra noen. Taket: bøndene må selv se hvem
//               sin sort det gjaldt. Veien videre er at refusjonen velger linje når den gjøres.
//
// Frakten deles ikke. Andelen til plattformen er det vi faktisk tok: for en ordre betalt med kort er det andelen som
// fulgte betalingen hos Stripe (application_fee_amount), minus det som gikk tilbake ved refusjon. For en ordre uten
// kortbetaling (den manuelle testbetalingen) er det hovedbondens prosent av plantesalget i ordren (andel_dropp,
// src/lib/niva.ts). Summen deles på bøndene etter beløpet deres, med største rest, så delene går opp. Stripes
// betalingsgebyr er ikke med.

export type Fordelingssort = {
  vare_id: string
  navn: string
  // Pluggene av sorten i droppet: det som står på lageret, og det som alt er pakket.
  lager: number
  // Medbonden som eier pluggene. Null: hovedbondens, eller felles.
  eier: string | null
  // Felles innkjøp, delt etter prosentene. Gjelder bare når sorten ikke har eier.
  felles: boolean
}

export type Fordelingspakke = { vare_id: string; innhold: { vare_id: string; antall: number }[] }

export type Fordelingsordre = {
  // Statusen fra statusFor i src/lib/ordre.ts. «refundert» er ikke med i omsetningen.
  status: string
  // Frakten kunden betalte, i kroner.
  frakt: number
  // Et tillegg til en bestilling kunden alt har i droppet (src/lib/tillegg.ts). Salget teller, men det er ikke en
  // bestilling til.
  tillegg?: boolean
  // Hver linje: varen i droppet (null når den ikke finnes lenger), antall, og det kunden betalte for linjen i kroner.
  linjer: { vare_id: string | null; antall: number; belop: number }[]
  // Andelen vi tok for ordren hos Stripe, i kroner, etter det som gikk tilbake ved refusjon (andelEtterRefusjon).
  // Null eller utelatt: ordren er ikke betalt med kort, og prosenten brukes.
  andel?: number | null
  // Det som er betalt tilbake på ordren, i kroner. For en ordre som ikke er helt refundert, er det en delvis refusjon.
  refundert?: number
}

export type Fordelingsgrunnlag = {
  hovedbonde: string
  // Rekkefølgen i rapporten. Hovedbonden står alltid først.
  medbonder: string[]
  // Medbøndenes del av de felles sortene, i hele prosent. Hovedbonden har resten.
  prosent: Record<string, number>
  sorter: Fordelingssort[]
  pakker: Fordelingspakke[]
  ordre: Fordelingsordre[]
  // Prosenten plattformen tar av plantesalget i ordre uten kortbetaling. Null når den ikke er kjent.
  plattform_prosent: number | null
}

export type Bondedel = { bonde: string; andel: number; belop: number }

export type Fordelingsrapport = {
  sorter: (Fordelingssort & { solgt: number; omsetning: number; bonder: Bondedel[] })[]
  bonder: { bonde: string; belop: number; plattform: number | null }[]
  omsetning: number
  // Salg som ikke kan knyttes til en sort i droppet (en vare som er borte, eller en tom pakke). Skal være 0.
  ufordelt: number
  frakt: number
  plattform: number | null
  plattform_prosent: number | null
  ordre: number
  refundert: number
  // Betalt tilbake på bestillinger som ikke er helt refundert. Ikke trukket fra noen bonde.
  delvis_refundert: number
}

const tilOre = (kroner: number) => Math.round(kroner * 100)
const tilKroner = (ore: number) => ore / 100

// Andelen vi beholdt av en kortbetaling, i øre. Ved refusjon gir Stripe andelen tilbake i samme forhold som beløpet
// (refund_application_fee, modellen punkt 3: 78 av 444 øre for 3700 av 21000), og det samme forholdet brukes her.
export function andelEtterRefusjon(avgift_ore: number, belop_ore: number, refundert_ore: number) {
  if (belop_ore <= 0) {
    return avgift_ore
  }
  const tilbake = Math.round((avgift_ore * Math.min(refundert_ore, belop_ore)) / belop_ore)
  return avgift_ore - tilbake
}

// Deler et beløp i øre etter vektene med største rest: hver får den hele delen sin, og ørene som er igjen, går til dem
// med størst rest. Lik rest: den som står først. Summen blir alltid beløpet. Vektene er hele tall, minst én over 0,
// og beløpet er et helt tall i øre, 0 eller mer.
export function delEtterVekt(ore: number, vekter: number[]): number[] {
  const sum = vekter.reduce((s, v) => s + v, 0)
  const deler = vekter.map((v) => Math.floor((ore * v) / sum))
  const rest = ore - deler.reduce((s, d) => s + d, 0)
  vekter
    .map((v, i) => ({ i, rest: (ore * v) % sum }))
    .sort((a, b) => b.rest - a.rest || a.i - b.i)
    .slice(0, rest)
    .forEach(({ i }) => deler[i]++)
  return deler
}

// Nøkkelen for en sort som vekter: hovedbonden først, så medbøndene i rekkefølge. En eier som ikke lenger er medbonde
// i droppet, får ingenting her: sorten regnes som hovedbondens, som er selgeren. Har medbøndene mer enn 100 prosent
// til sammen, deles det på summen, så ingen får en negativ del.
export function nokkelFor(sort: Fordelingssort, medbonder: string[], prosent: Record<string, number>) {
  if (sort.eier && medbonder.includes(sort.eier)) {
    return [0, ...medbonder.map((b) => (b === sort.eier ? 1 : 0))]
  }
  if (!sort.eier && sort.felles) {
    const deler = medbonder.map((b) => Math.max(0, Math.floor(prosent[b] ?? 0)))
    return [Math.max(0, 100 - deler.reduce((s, p) => s + p, 0)), ...deler]
  }
  return [1, ...medbonder.map(() => 0)]
}

export function fordel(g: Fordelingsgrunnlag): Fordelingsrapport {
  const bonder = [g.hovedbonde, ...g.medbonder.filter((b) => b !== g.hovedbonde)]
  const medbonder = bonder.slice(1)
  const omsetning = new Map(g.sorter.map((s) => [s.vare_id, 0]))
  const solgt = new Map(g.sorter.map((s) => [s.vare_id, 0]))
  const pakker = new Map(g.pakker.map((p) => [p.vare_id, p.innhold.filter((i) => omsetning.has(i.vare_id) && i.antall > 0)]))
  const telle = g.ordre.filter((o) => o.status !== "refundert")
  let ufordelt = 0

  for (const o of telle) {
    for (const linje of o.linjer) {
      const ore = tilOre(linje.belop)
      const innhold = linje.vare_id ? pakker.get(linje.vare_id) : undefined
      if (linje.vare_id && omsetning.has(linje.vare_id)) {
        omsetning.set(linje.vare_id, omsetning.get(linje.vare_id)! + ore)
        solgt.set(linje.vare_id, solgt.get(linje.vare_id)! + linje.antall)
      } else if (innhold?.length) {
        // En pakke: linjen deles på sortene i den etter antall plugger.
        delEtterVekt(ore, innhold.map((i) => i.antall)).forEach((del, n) => {
          const vare_id = innhold[n].vare_id
          omsetning.set(vare_id, omsetning.get(vare_id)! + del)
          solgt.set(vare_id, solgt.get(vare_id)! + innhold[n].antall * linje.antall)
        })
      } else {
        ufordelt += ore
      }
    }
  }

  const totalt = new Map(bonder.map((b) => [b, 0]))
  const sorter = g.sorter.map((sort) => {
    const vekter = nokkelFor(sort, medbonder, g.prosent)
    const sum = vekter.reduce((s, v) => s + v, 0)
    const ore = omsetning.get(sort.vare_id)!
    const deler = delEtterVekt(ore, vekter)
    deler.forEach((del, i) => totalt.set(bonder[i], totalt.get(bonder[i])! + del))
    return {
      vare_id: sort.vare_id,
      navn: sort.navn,
      lager: sort.lager,
      eier: sort.eier && medbonder.includes(sort.eier) ? sort.eier : null,
      felles: !sort.eier && sort.felles,
      solgt: solgt.get(sort.vare_id)!,
      omsetning: tilKroner(ore),
      bonder: bonder.map((bonde, i) => ({
        bonde,
        andel: Math.round((vekter[i] / sum) * 10000) / 100,
        belop: tilKroner(deler[i]),
      })),
    }
  })

  // Det vi tok, ordre for ordre. Mangler prosenten for en ordre uten kortbetaling, er summen ikke kjent.
  const perOrdre = telle.map((o) =>
    o.andel != null
      ? tilOre(o.andel)
      : g.plattform_prosent == null
        ? null
        : Math.round((o.linjer.reduce((s, l) => s + tilOre(l.belop), 0) * g.plattform_prosent) / 100)
  )
  const plattformOre = perOrdre.some((p) => p == null) ? null : perOrdre.reduce<number>((s, p) => s + p!, 0)
  const fordelt = [...totalt.values()].reduce((s, o) => s + o, 0)
  const plattformDeler =
    plattformOre == null
      ? null
      : fordelt > 0
        ? delEtterVekt(plattformOre, bonder.map((b) => totalt.get(b)!))
        : bonder.map((_, i) => (i === 0 ? plattformOre : 0))
  const perBonde = bonder.map((bonde, i) => ({
    bonde,
    belop: tilKroner(totalt.get(bonde)!),
    plattform: plattformDeler == null ? null : tilKroner(plattformDeler[i]),
  }))

  return {
    sorter,
    bonder: perBonde,
    omsetning: tilKroner(fordelt),
    ufordelt: tilKroner(ufordelt),
    frakt: tilKroner(telle.reduce((s, o) => s + tilOre(o.frakt), 0)),
    plattform: plattformOre == null ? null : tilKroner(plattformOre),
    plattform_prosent: g.plattform_prosent,
    ordre: telle.filter((o) => !o.tillegg).length,
    refundert: g.ordre.length - telle.length,
    delvis_refundert: tilKroner(telle.reduce((s, o) => s + tilOre(o.refundert ?? 0), 0)),
  }
}
