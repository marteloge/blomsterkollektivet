import { droppendringSkjema, utkastSkjema } from "../skjema"

// Utsnittet bonden velger for toppbildet: to hele prosenter fra 0 til 100, «70% 45%». Alt annet avvises (400).
const endring = (fokus: unknown) =>
  droppendringSkjema.safeParse({ toppbilde: { url: "/static/topp.webp", speilet: false, fokus } })

const utkast = {
  navn: "Vårdropp",
  ingress: "",
  sendes: "April",
  frist: null,
  enhet: 1,
  frakt: 0,
  tagger: [],
  levering: [],
  rabattrinn: [],
  varer: [],
  pakker: [],
}

describe("utsnittet av toppbildet", () => {
  it.each(["0% 0%", "100% 100%", "70% 45%", "5% 100%"])("godtar %s", (fokus) => {
    expect(endring(fokus).success).toBe(true)
  })

  it.each(["101% 50%", "50%", "50% 50% 50%", "50.5% 50%", "-1% 50%", "050% 50%", "50%  50%", "50% 50", "center", ""])(
    "avviser %j",
    (fokus) => {
      expect(endring(fokus).success).toBe(false)
    }
  )

  it("lar null sette utsnittet tilbake til midten, og lar det være ute", () => {
    expect(endring(null).data?.toppbilde?.fokus).toBeNull()
    const uten = droppendringSkjema.safeParse({ toppbilde: { url: "/static/topp.webp", speilet: false } })
    expect(uten.success && uten.data.toppbilde?.fokus).toBeUndefined()
  })

  it("gir utkast lagret før utsnittet fantes, midten", () => {
    const svar = utkastSkjema.parse({ ...utkast, toppbilde: { url: "/static/topp.webp", speilet: true } })
    expect(svar.toppbilde).toEqual({ url: "/static/topp.webp", speilet: true, fokus: null })
  })

  it("avviser et ugyldig utsnitt i utkastet", () => {
    const svar = utkastSkjema.safeParse({ ...utkast, toppbilde: { url: "/static/topp.webp", speilet: false, fokus: "70%" } })
    expect(svar.success).toBe(false)
  })
})
