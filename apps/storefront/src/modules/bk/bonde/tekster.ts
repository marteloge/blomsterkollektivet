import { Soknadsstatus } from "@lib/bk/typer"

export const SOKNADSSTATUS: Record<Soknadsstatus, string> = {
  soknad: "Venter på svar",
  avvist: "Ikke godkjent",
  utkast: "Utkast",
  til_godkjenning: "Sendt til godkjenning",
  lagt_ut: "Lagt ut",
}
