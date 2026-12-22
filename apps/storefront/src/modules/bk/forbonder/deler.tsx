import { useTranslations } from "next-intl"
import { ReactNode } from "react"

// Små deler som går igjen i seksjonene på /for-bonder.

// Linjen «I dag» over overskriften: det som er tungvint nå.
export function Idag({ children }: { children: ReactNode }) {
  const t = useTranslations("forbonder")
  return (
    <p className="idag">
      <b>{t("idag")}</b>
      {children}
    </p>
  )
}

// Statusmerket. Formen på prikken sier det samme som ordet (landing.css): fylt = virker nå, halv = delvis eller
// bygget men ikke åpnet, ring = kommer.
export function Status({ type, children }: { type: "na" | "forst" | "kommer"; children: ReactNode }) {
  const klasse = type === "na" ? "status s-na" : type === "forst" ? "status s-forst" : "status"
  return <span className={klasse}>{children}</span>
}

// Et blomsterhode fra public/blaatrykk/hoder, til eksemplene.
export function Blomsterhode({ navn }: { navn: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/blaatrykk/hoder/${navn}.webp`} alt="" width={120} height={120} loading="lazy" />
}
