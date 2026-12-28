import { createStep, createWorkflow, StepResponse, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { acquireLockStep, releaseLockStep } from "@medusajs/medusa/core-flows"
import { osloDato } from "../../lib/folging"
import {
  blomstringsdag,
  HENTING_EKSTRA_DAGER,
  lesOrdreForVurdering,
  lesSorter,
  PAKKE_DAGER,
  plussDager,
  sendesKlokka,
  vurderingService,
} from "../../lib/vurdering"
import { sprakFra } from "../../lib/tekster"

// INVITASJONENE for en ordre som er sendt (src/subscribers/vurdering-ordre-sendt.ts): spørsmålet om pakken fem dager
// etter, og spørsmålet om blomstringen når den første sorten skal stå i blomst (src/lib/vurdering.ts). Bare for en
// betalt ordre i et dropp. Finnes invitasjonen fra før, lages den ikke på nytt, så hendelsen kan komme to ganger.
// sendt_at kan settes for å lage dem for et annet tidspunkt enn da ordren ble sendt.

type Inn = { order_id: string; sendt_at?: string }

const lagVurderingsinvitasjonerStep = createStep(
  "lag-vurderingsinvitasjoner",
  async (inn: Inn, { container }) => {
    const ordre = await lesOrdreForVurdering(container, inn.order_id)
    if (!ordre) {
      return new StepResponse({ laget: [] as string[] }, [] as string[])
    }
    const service = vurderingService(container)
    const sendt = osloDato(inn.sendt_at ? new Date(inn.sendt_at) : ordre.sendt ?? new Date())
    const finnes = new Set(
      (await service.listVurderingInvitasjons({ kilde_type: "ordre", kilde_id: ordre.id })).map((i) => i.runde)
    )
    const sorter = await lesSorter(container, ordre.sorter)
    const felles = {
      kilde_type: "ordre" as const,
      kilde_id: ordre.id,
      bonde_id: ordre.bonde_id,
      epost: ordre.epost,
      kunde_id: ordre.kunde_id,
      fornavn: ordre.fornavn,
      sted: ordre.sted,
      sprak: sprakFra(ordre.sprak),
      kildenavn: ordre.dropp,
      kildemaned: sendt.slice(0, 7),
    }
    const nye = [
      ...(finnes.has("pakke")
        ? []
        : [
            {
              ...felles,
              runde: "pakke" as const,
              sendes_at: sendesKlokka(plussDager(sendt, PAKKE_DAGER + (ordre.henting ? HENTING_EKSTRA_DAGER : 0))),
            },
          ]),
      ...(finnes.has("blomstring") || !sorter.length
        ? []
        : [
            {
              ...felles,
              runde: "blomstring" as const,
              sendes_at: sendesKlokka(
                blomstringsdag(
                  sendt,
                  sorter.map((s) => ({ fra: s.blomstring_fra, til: s.blomstring_til }))
                )
              ),
            },
          ]),
    ]
    const laget = nye.length ? await service.createVurderingInvitasjons(nye) : []
    const ider = laget.map((i) => i.id)
    return new StepResponse({ laget: ider }, ider)
  },
  async (ider, { container }) => {
    if (ider?.length) {
      await vurderingService(container).deleteVurderingInvitasjons(ider)
    }
  }
)

// Låsen gjør at to hendelser for samme ordre samtidig ikke begge finner «ingen invitasjon» og lager to. Den andre
// venter og ser at de finnes. Databasen har i tillegg en unik nøkkel på kilde og runde.
export const lagVurderingsinvitasjonerWorkflow = createWorkflow("lag-vurderingsinvitasjoner", function (inn: Inn) {
  const las = transform({ inn }, ({ inn }) => `vurdering-ordre-${inn.order_id}`)
  acquireLockStep({ key: las, timeout: 10, ttl: 30, executeOnSubWorkflow: true })
  const laget = lagVurderingsinvitasjonerStep(inn)
  releaseLockStep({ key: las, executeOnSubWorkflow: true })
  return new WorkflowResponse(laget)
})
