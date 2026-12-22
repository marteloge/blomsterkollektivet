// Bare stier i butikken godtas der en lenke sender kunden videre (språkbyttet, innloggingen). Ellers kunne en lenke
// på vårt eget domene sendt henne til et annet nettsted. Nettleseren fjerner tabulator og linjeskift før den leser en
// adresse, så «/\t/annet.no» blir «//annet.no»: derfor avvises kontrolltegn og bakstrek, og adressen tolkes før den
// godtas. Svaret er stien, søket og ankeret, aldri en hel adresse.
const BASE = "https://butikk.invalid"

export function tryggSti(sti: string | null | undefined, reserve: string): string {
  if (!sti || !sti.startsWith("/") || /[\u0000-\u001f\u007f\\]/.test(sti)) {
    return reserve
  }
  try {
    const url = new URL(sti, BASE)
    return url.origin === BASE ? `${url.pathname}${url.search}${url.hash}` : reserve
  } catch {
    return reserve
  }
}
