import { delProve, erProvedropp } from "@lib/bk/prove"
import { Oversiktssort } from "@lib/bk/typer"
import { Bibliotekssort } from "./utvalg"

// PRØVEDROPPENE på oversikten og slektssiden skilles ut her, på tjeneren, før sortene sendes til nettleseren
// (lib/bk/prove.ts leser listen over prøvebønder, og den finnes bare på tjeneren). Det som står igjen i selges_i, er
// ekte salg: bare det teller i «Kan bestilles nå», merket på kortet og «Kan bestilles av» i panelet.
export const skillProve = (sorter: Oversiktssort[]): Bibliotekssort[] =>
  sorter.map((sort) => {
    const { ekte, prove } = delProve(sort.selges_i, erProvedropp)
    return { ...sort, selges_i: ekte, prove_i: prove }
  })
