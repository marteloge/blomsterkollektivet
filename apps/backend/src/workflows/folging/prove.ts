import { ContainerRegistrationKeys, MedusaError, Modules } from "@medusajs/framework/utils"
import { createStep, createWorkflow, StepResponse, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { backendadresse, butikkadresse, osloDato } from "../../lib/folging"
import { tekst } from "../../lib/tekster"
import {
  droppApnetDel,
  folgingsepost,
  fristSnartDel,
  nyHendelseDel,
  velkommenDel,
  type Bondedata,
  type Droppdata,
  type Epostdel,
  type Hendelsedata,
} from "../../lib/varsel"
import { KOLLEKTIVET, lesBondetema } from "../../lib/epost/tema"
import { BONDE_MODULE } from "../../modules/bonde"
import type BondeService from "../../modules/bonde/service"
import type { Proveinn } from "./skjema"

// «SEND EN E-POST TIL MEG SELV» (regel 10 i docs/folg-og-varsler.md): Marte ser hvordan en e-post ser ut, med en
// ekte bonde, det nyeste droppet og den neste hendelsen der de finnes. Går til adressen hun er logget inn med.
// Ingen utsending eller mottaker lages, og lenkene for avmelding er eksempler som ikke melder av noe.
// Lokalt skrives e-posten i loggen.

type Inn = Proveinn & { bruker_id: string }

const EKSEMPELBONDE: Bondedata = { merke: "Blomster i Byen", navn: "Marte", sted: "Stavanger", handle: "blomster-i-byen" }

const sendProveStep = createStep("send-prove", async ({ bruker_id, type, sprak }: Inn, { container }) => {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data: brukere } = await query.graph({ entity: "user", fields: ["email"], filters: { id: bruker_id } })
  const til = brukere[0]?.email
  if (!til) {
    throw new MedusaError(MedusaError.Types.NOT_FOUND, "Fant ikke adressen din")
  }
  const butikk = butikkadresse(container)
  const { data: dropper } = await query.graph({
    entity: "dropp",
    fields: [
      "handle", "navn", "ingress", "frist_at", "stenger_at", "sendes", "frakt", "created_at", "varer.type",
      "bonde.id", "bonde.handle", "bonde.merke", "bonde.navn", "bonde.sted",
    ],
  })
  const nyeste = dropper
    .filter((d) => d.bonde)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())[0]
  // Den neste hendelsen hos samme bonde, så en samlet e-post bare handler om henne.
  const hendelser = nyeste?.bonde
    ? await (container.resolve(BONDE_MODULE) as BondeService).listHendelses(
        { bonde_id: nyeste.bonde.id, dato: { $gte: osloDato() } },
        { order: { dato: "ASC" }, take: 1 }
      )
    : []
  const bonde: Bondedata = nyeste?.bonde
    ? { merke: nyeste.bonde.merke, navn: nyeste.bonde.navn, sted: nyeste.bonde.sted, handle: nyeste.bonde.handle }
    : EKSEMPELBONDE
  const dropp: Droppdata = nyeste
    ? {
        navn: nyeste.navn,
        handle: nyeste.handle,
        ingress: nyeste.ingress,
        frist_at: nyeste.frist_at ? new Date(nyeste.frist_at) : new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        stenger_at: nyeste.stenger_at ? new Date(nyeste.stenger_at) : null,
        sendes: nyeste.sendes,
        frakt: Number(nyeste.frakt),
        antall_sorter: (nyeste.varer ?? []).filter((v) => v?.type === "sort").length,
      }
    : {
        navn: "Scoop",
        handle: "scoop",
        ingress: "Tretten sorter skabiosa som pluggplanter.",
        frist_at: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        stenger_at: null,
        sendes: "April",
        frakt: 79,
        antall_sorter: 13,
      }
  const h = hendelser[0]
  const hendelse: Hendelsedata = h
    ? {
        type: h.type,
        tittel: h.tittel,
        tekst: h.tekst,
        dato: h.dato,
        fra: h.fra,
        til: h.til,
        sted: h.sted,
        sted_tekst: h.sted_tekst,
        pris: h.pris,
        plasser: h.plasser,
      }
    : {
        type: "kurs",
        tittel: "Såkurs i drivhuset",
        tekst: "Du sår ditt eget brett og tar det med hjem.",
        dato: osloDato(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)),
        fra: "11:00",
        til: "14:00",
        sted: "hagen",
        sted_tekst: null,
        pris: "350 kr",
        plasser: 8,
      }

  const bondemal = { mal_type: "bonde", navn: bonde.merke, personnavn: bonde.navn, sted: bonde.sted, sti: `/bonde/${bonde.handle}` }
  const lagd = {
    velkommen: () => [velkommenDel(sprak, bondemal, ["dropp", "frist", "hendelser"], butikk)],
    dropp_apnet: () => [droppApnetDel(sprak, { dropp, bonde, medbonder: [], plante: null }, butikk)],
    dropp_apnet_plante: () => [droppApnetDel(sprak, { dropp, bonde, medbonder: [], plante: "Skabiosa" }, butikk)],
    frist_snart: () => [fristSnartDel(sprak, { dropp, bonde, medbonder: [], dager: 3 }, butikk)],
    ny_hendelse: () => [nyHendelseDel(sprak, { hendelse, bonde }, butikk)],
    samlet: () => [
      droppApnetDel(sprak, { dropp, bonde, medbonder: [], plante: null }, butikk),
      nyHendelseDel(sprak, { hendelse, bonde }, butikk),
    ],
  }[type]()
  const av = {
    href: `${butikk}/varsler/av/eksempel`,
    tekst: tekst(sprak, "epost.folg.avOm", { navn: type === "dropp_apnet_plante" ? "Skabiosa" : bonde.merke }),
  }
  const deler: Epostdel[] = lagd.map(({ del }) => ({ ...del, av }))
  // Med bondens tema, som e-posten følgerne får. Eksempelbonden finnes ikke, og får vårt.
  const tema = (await lesBondetema(container, { handle: bonde.handle }))?.tema ?? KOLLEKTIVET
  const epost = {
    sprak,
    tema,
    emne: `[Prøve] ${
      lagd.length > 1 ? tekst(sprak, "epost.folg.samlet.emne", { merke: bonde.merke }) : lagd[0].emne
    }`,
    innledning: lagd.length > 1 ? tekst(sprak, "epost.folg.samlet.tekst") : null,
    deler,
    fordi:
      type === "velkommen"
        ? tekst(sprak, "epost.folg.fordiVelkommen", { epost: til, navn: bonde.merke })
        : tekst(sprak, "epost.folg.fordi", { navn: type === "dropp_apnet_plante" ? "Skabiosa" : bonde.merke }),
    av,
    velg: `${butikk}/varsler/eksempel`,
    ikkeDeg: type === "velkommen" ? { href: av.href, tekst: tekst(sprak, "epost.folg.velkommen.ikkeDeg") } : null,
  }
  const headers = {
    "List-Unsubscribe": `<${backendadresse(container)}/varsler/av/eksempel>`,
    "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
  }
  const avsendernavn = tekst(sprak, "epost.folg.fra", { merke: bonde.merke })
  const { html, tekst: tekstutgave } = folgingsepost(epost)
  // Som i send.ts: lokalt er hele tekstutgaven med i data, som er det loggen viser.
  const utvikling = (process.env.NODE_ENV || "development") === "development"
  await container.resolve(Modules.NOTIFICATION).createNotifications({
    to: til,
    channel: "email",
    template: `folging.prove.${type}`,
    content: { subject: epost.emne, html, text: tekstutgave },
    provider_data: { headers, avsendernavn },
    data: utvikling ? { emne: epost.emne, avsendernavn, headers, tekst: tekstutgave } : { type, sprak },
  })
  return new StepResponse({ til, emne: epost.emne })
})

export const sendProveWorkflow = createWorkflow("send-prove", function (inn: Inn) {
  return new WorkflowResponse(sendProveStep(inn))
})
