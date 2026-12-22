/// <reference types="jest" />
import { createHmac } from "node:crypto"
import { signerSvix, svixStemmer } from "../resend-webhook"

// Signaturen fra Resend (Svix) må godtas når den er ekte, og avvises når noe er endret, gammelt eller mangler.
const NOKKEL = Buffer.from("en hemmelig nøkkel til testen").toString("base64")
const HEMMELIGHET = `whsec_${NOKKEL}`
const NA = Date.UTC(2026, 11, 21, 12)
const TID = String(NA / 1000)
const BODY = '{"type":"email.bounced","data":{"to":["a@test.local"],"bounce":{"type":"Permanent"}}}'

// Uavhengig av koden som testes: slik Svix beskriver signaturen.
const fasit = createHmac("sha256", Buffer.from(NOKKEL, "base64")).update(`msg_1.${TID}.${BODY}`).digest("base64")

describe("signaturen fra Resend", () => {
  it("signerer som Svix beskriver", () => {
    expect(signerSvix(HEMMELIGHET, "msg_1", TID, BODY)).toBe(fasit)
  })

  it("godtar en ekte signatur, også blant flere nøkler", () => {
    expect(svixStemmer(HEMMELIGHET, { id: "msg_1", tidspunkt: TID, signatur: `v1,${fasit}` }, BODY, NA)).toBe(true)
    expect(svixStemmer(HEMMELIGHET, { id: "msg_1", tidspunkt: TID, signatur: `v1,annen v1,${fasit}` }, Buffer.from(BODY), NA)).toBe(true)
  })

  it("avviser endret innhold, feil id, feil nøkkel og manglende felt", () => {
    const hoder = { id: "msg_1", tidspunkt: TID, signatur: `v1,${fasit}` }
    expect(svixStemmer(HEMMELIGHET, hoder, BODY.replace("a@", "b@"), NA)).toBe(false)
    expect(svixStemmer(HEMMELIGHET, { ...hoder, id: "msg_2" }, BODY, NA)).toBe(false)
    expect(svixStemmer(`whsec_${Buffer.from("en annen").toString("base64")}`, hoder, BODY, NA)).toBe(false)
    expect(svixStemmer(HEMMELIGHET, { ...hoder, signatur: undefined }, BODY, NA)).toBe(false)
    expect(svixStemmer(HEMMELIGHET, { ...hoder, signatur: `v0,${fasit}` }, BODY, NA)).toBe(false)
  })

  it("avviser en melding mer enn fem minutter fra klokka", () => {
    const hoder = { id: "msg_1", tidspunkt: TID, signatur: `v1,${fasit}` }
    expect(svixStemmer(HEMMELIGHET, hoder, BODY, NA + 4 * 60 * 1000)).toBe(true)
    expect(svixStemmer(HEMMELIGHET, hoder, BODY, NA + 6 * 60 * 1000)).toBe(false)
    expect(svixStemmer(HEMMELIGHET, hoder, BODY, NA - 6 * 60 * 1000)).toBe(false)
  })
})
