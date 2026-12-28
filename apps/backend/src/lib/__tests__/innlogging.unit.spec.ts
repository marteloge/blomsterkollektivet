/// <reference types="jest" />
import { bevistAdresse, type Identitet, losPassordadresse, passordSomSkalGjoresUbrukelig } from "../innlogging"

// Når en identitet med bevist adresse (google eller lenke) kobles til en konto, skal passordet gjøres ubrukelig
// første gang, og bare da (src/lib/innlogging.ts, sikkerhetsregelen).

const KUNDE = "cus_1"
const ADRESSE = "kari@eksempel.no"
const passord = (app_metadata: Record<string, unknown> = { customer_id: KUNDE }): Identitet => ({
  id: "authid_passord",
  app_metadata,
  provider_identities: [{ provider: "emailpass", entity_id: "Kari@eksempel.no" }],
})
const google = (
  id = "authid_google",
  app_metadata: Record<string, unknown> | null = { customer_id: KUNDE },
  epost = ADRESSE
): Identitet => ({
  id,
  app_metadata,
  provider_identities: [{ provider: "google", entity_id: "1234", user_metadata: { email: epost } }],
})
const lenke = (id = "authid_lenke", epost = ADRESSE): Identitet => ({
  id,
  app_metadata: { customer_id: KUNDE },
  provider_identities: [{ provider: "lenke", entity_id: epost, user_metadata: { email: epost } }],
})
const avgjor = (identiteter: Identitet[]) => passordSomSkalGjoresUbrukelig(KUNDE, ADRESSE, identiteter, "authid_ny")

describe("passordSomSkalGjoresUbrukelig", () => {
  it("første kobling gjør passordet på emailpass-identiteten ubrukelig", () => {
    expect(avgjor([passord()])).toBe("Kari@eksempel.no")
  })

  it("rører ikke passordet når en identitet som beviser adressen, var koblet fra før", () => {
    expect(avgjor([passord(), google()])).toBeNull()
    expect(avgjor([passord(), lenke()])).toBeNull()
  })

  it("en google- eller lenke-identitet med en annen adresse teller ikke som koblet fra før", () => {
    expect(avgjor([passord(), google("authid_google", { customer_id: KUNDE }, "annen@eksempel.no")])).toBe(
      "Kari@eksempel.no"
    )
    expect(avgjor([passord(), lenke("authid_lenke", "annen@eksempel.no")])).toBe("Kari@eksempel.no")
  })

  it("identiteten som kobles nå, teller ikke som koblet fra før", () => {
    expect(avgjor([passord(), lenke("authid_ny")])).toBe("Kari@eksempel.no")
  })

  it("en bevist identitet koblet til en annen kunde teller ikke", () => {
    expect(avgjor([passord(), google("authid_annen", { customer_id: "cus_2" })])).toBe("Kari@eksempel.no")
  })

  it("rører aldri en emailpass-identitet som også er administrator", () => {
    expect(avgjor([passord({ customer_id: KUNDE, user_id: "user_1" })])).toBeNull()
  })

  it("en fjernet administrator (user_id er null) hindrer ikke", () => {
    expect(avgjor([passord({ customer_id: KUNDE, user_id: null })])).toBe("Kari@eksempel.no")
  })

  it("kunde uten emailpass-identitet: ingenting å gjøre ubrukelig", () => {
    expect(avgjor([])).toBeNull()
  })
})

describe("bevistAdresse", () => {
  it("godtar aldri emailpass, heller ikke med adressen i user_metadata", () => {
    expect(bevistAdresse({ provider: "emailpass", entity_id: ADRESSE, user_metadata: { email: ADRESSE } })).toBeNull()
  })
})

describe("losPassordadresse", () => {
  it("en emailpass-identitet uten aktør gir adressen i små bokstaver", () => {
    expect(losPassordadresse(passord({}))).toBe(ADRESSE)
    expect(losPassordadresse(passord({ customer_id: null }))).toBe(ADRESSE)
  })

  it("en identitet med kunde eller administrator er ikke løs", () => {
    expect(losPassordadresse(passord())).toBeNull()
    expect(losPassordadresse(passord({ user_id: "user_1" }))).toBeNull()
  })

  it("google og lenke er aldri løse passordidentiteter", () => {
    expect(losPassordadresse(google("authid_google", {}))).toBeNull()
    expect(losPassordadresse({ ...lenke(), app_metadata: {} })).toBeNull()
  })
})
