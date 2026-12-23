/// <reference types="jest" />
import { fase, harSluttsalg, kanBestilles } from "../fase"

// Én regel for når et dropp tar imot bestillinger, og hvilken fase det er i (src/lib/fase.ts).

const FRIST = "2027-02-28T22:59:59Z"
const STENGER = "2027-03-07T22:59:59Z"
const tid = (iso: string) => new Date(iso).getTime()
const dropp = (felt: Partial<{ status: string; frist_at: string | null; stenger_at: string | null }> = {}) => ({
  status: "apent",
  frist_at: FRIST,
  stenger_at: STENGER,
  ...felt,
})

describe("kanBestilles og fase", () => {
  it("før fristen: kan bestilles, ordinær fase", () => {
    const na = tid("2027-02-10T12:00:00Z")
    expect(kanBestilles(dropp(), na)).toBe(true)
    expect(fase(dropp(), na)).toBe("ordinaer")
  })

  it("på selve fristen er det fortsatt ordinær fase", () => {
    expect(fase(dropp(), tid(FRIST))).toBe("ordinaer")
  })

  it("etter fristen og før Lukker for pakking: sluttsalg", () => {
    const na = tid("2027-03-01T08:00:00Z")
    expect(kanBestilles(dropp(), na)).toBe(true)
    expect(fase(dropp(), na)).toBe("sluttsalg")
  })

  it("etter Lukker for pakking: stengt, ingen fase", () => {
    const na = tid("2027-03-08T08:00:00Z")
    expect(kanBestilles(dropp(), na)).toBe(false)
    expect(fase(dropp(), na)).toBeNull()
  })

  it("uten Lukker for pakking stenger droppet på fristen, uten sluttsalg", () => {
    const utenStenger = dropp({ stenger_at: null })
    expect(kanBestilles(utenStenger, tid("2027-02-28T12:00:00Z"))).toBe(true)
    expect(kanBestilles(utenStenger, tid("2027-03-01T08:00:00Z"))).toBe(false)
    expect(fase(utenStenger, tid("2027-03-01T08:00:00Z"))).toBeNull()
    expect(harSluttsalg(utenStenger)).toBe(false)
  })

  it("uten frist kan det bestilles så lenge det er åpent, i ordinær fase", () => {
    const utenFrist = dropp({ frist_at: null, stenger_at: null })
    expect(kanBestilles(utenFrist, tid("2030-01-01T00:00:00Z"))).toBe(true)
    expect(fase(utenFrist, tid("2030-01-01T00:00:00Z"))).toBe("ordinaer")
  })

  it.each(["planlagt", "kommer", "pakkes", "sendt"])("status %s kan ikke bestilles, heller ikke i sluttsalget", (status) => {
    const na = tid("2027-03-01T08:00:00Z")
    expect(kanBestilles(dropp({ status }), na)).toBe(false)
    expect(fase(dropp({ status }), na)).toBeNull()
  })

  it("sluttsalg krever Lukker for pakking etter fristen", () => {
    expect(harSluttsalg(dropp())).toBe(true)
    expect(harSluttsalg(dropp({ stenger_at: FRIST }))).toBe(false)
    expect(harSluttsalg(dropp({ frist_at: null }))).toBe(false)
  })
})
