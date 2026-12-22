import type { Melding, Samtale } from "@lib/bk/samtale"
import { useFormatter, useTranslations } from "next-intl"

// Det systemlinjen trenger av next-intl-oversetteren for navnerommet samtale.
type Oversetter = { has(nokkel: string): boolean } & ((nokkel: string, verdier?: Record<string, string | number>) => string)

// Systemlinjen på språket som leses. «Sendt» uten sporingsnummer har sin egen tekst.
export function systemlinje(
  t: Oversetter,
  nokkel: string | null | undefined,
  verdier: Record<string, string | number> | null | undefined
) {
  if (!nokkel) return null
  const full = nokkel === "ordre.sendt" && !verdier?.sporingsnummer ? "system.ordre.sendtUtenSporing" : `system.${nokkel}`
  return t.has(full) ? t(full, verdier ?? {}) : null
}

// MELDINGSLISTEN i en samtale, for bonden og kunden. Gruppert per dag, eldste først. Systemlinjene («Pakken er sendt»)
// står i midten og dempet, og er lagret som en nøkkel med verdier som oversettes her (samtale.system.<nokkel>).
// Hver melding har avsender og tid som tekst, så de leses opp. Listen er en logg: nye meldinger leses opp av seg selv.
export default function Meldinger({ samtale, jeg }: { samtale: Samtale; jeg: "bonde" | "kunde" }) {
  const t = useTranslations("samtale")
  const format = useFormatter()
  const dagen = (dato: string) => format.dateTime(new Date(dato), { weekday: "long", day: "numeric", month: "long" })
  const navn = { bonde: jeg === "bonde" ? t("du") : samtale.bonde.navn, kunde: jeg === "kunde" ? t("du") : samtale.kunde_navn }

  const dager: { dag: string; meldinger: Melding[] }[] = []
  for (const m of samtale.meldinger) {
    const dag = dagen(m.dato)
    if (dager.at(-1)?.dag !== dag) dager.push({ dag, meldinger: [] })
    dager.at(-1)!.meldinger.push(m)
  }

  const systemtekst = (m: Melding) => systemlinje(t, m.system_nokkel, m.system_verdier) ?? m.tekst ?? ""

  return (
    <div className="sa-logg" role="log" aria-live="polite" aria-label={t("meldinger")}>
      {dager.length === 0 && <p className="sa-tomt">{t("ingenMeldinger")}</p>}
      {dager.map(({ dag, meldinger }) => (
        <div key={dag} className="sa-dag" role="group" aria-label={dag}>
          <h3 className="sa-dagtittel">{dag}</h3>
          <ol>
            {meldinger.map((m) => {
              const kl = <time dateTime={m.dato}>{format.dateTime(new Date(m.dato), { hour: "2-digit", minute: "2-digit" })}</time>
              if (m.fra === "system") {
                return (
                  <li key={m.id} className="sa-system">
                    {systemtekst(m)} · {kl}
                  </li>
                )
              }
              return (
                <li key={m.id} className="sa-melding" data-min={m.fra === jeg || undefined}>
                  <p className="sa-hvem">
                    <b>{navn[m.fra]}</b> · {kl}
                  </p>
                  <p className="sa-tekst">{m.tekst}</p>
                </li>
              )
            })}
          </ol>
        </div>
      ))}
    </div>
  )
}
