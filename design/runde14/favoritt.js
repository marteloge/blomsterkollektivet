// RUNDE 14: skriptet til skissene favoritt-*.html. Toppen som i butikken (landingskript.tsx), overgangen inn i klyngen,
// søket, og kortet for sorten man velger. Hvilket forslag som vises, står på <html> (data-overgang, data-tom, data-mobil),
// og kan byttes med ?overgang=, ?tom=, ?mobil= og ?rolig=1 i adressen (settes i <head> før siden tegnes).
// Bare for skissene: i butikken hører dette hjemme i hvem-dyrker.tsx og landingskript.tsx (se favoritt.html).

const rot = document.documentElement
const rolig = rot.classList.contains("rolig")
const smal = matchMedia("(max-width: 900px)")
const glid = rolig ? "instant" : "smooth"

// Bøndene og hva kortet sier om hver sort, slik butikken viste det 2026-12-27 (localhost:8100, testdata).
const BONDER = {
  byen: { merke: "Blomster i Byen", navn: "Marte", sted: "Stavanger", bilde: "assets/folk/marte.jpg", utsnitt: "--fokus:47% 32%;--zoom:1.7" },
  test: { merke: "Testgården", navn: "Test Bonde", sted: "Stavanger" },
}
const SORTER = {
  "banana-scoop": { bonder: ["byen", "test"], neste: "Bestill i droppet Scoop" },
  "bon-bon-scoop-punch": { bonder: ["test"], neste: "Se Bon Bon Scoop Punch i plantebiblioteket" },
  "candy-scoop": { bonder: ["test"], neste: "Bestill i droppet Kassetest vinter" },
  "focal-scoop-white": { bonder: ["byen", "test"], neste: "Bestill i droppet Scoop" },
  "lavender-scoop": { bonder: ["test"], neste: "Bestill i droppet Kassetest vinter" },
  "red-velvet-scoop": { bonder: ["byen", "test"], neste: "Bestill i droppet Scoop" },
}

const toppen = document.getElementById("toppen")
const fast = document.getElementById("fast")
const klynge = document.querySelector(".treffliste")
const inn = document.querySelector(".bibliotekinn")
const kort = document.getElementById("sortkort")
const venterne = [...document.querySelectorAll(".venter")]
const melding = document.getElementById("melding")
const felt = document.getElementById("sokeord")
const antall = document.querySelector(".antall")
const ingentreff = document.querySelector(".ingentreff")
const fargeknapper = [...document.querySelectorAll(".farger button")]
let valgt = null
let farge = ""

// TOPPEN: står fast mens siden ruller over den. --rull går fra 0 til 1, og blomstene faller ut (stilarket).
const oppdater = () => {
  const rull = Math.min(1, Math.max(0, scrollY / (toppen.offsetHeight * 0.75)))
  rot.style.setProperty("--rull", rull.toFixed(3))
  fast.classList.toggle("ute", rull >= 1)
  fast.classList.toggle("falmet", rull > 0.4)
  rot.classList.toggle("forbi", rull >= 1)
}
if (!rolig) {
  rot.classList.add("fester")
  toppen.classList.add("spirer")
  let ramme = 0
  addEventListener("scroll", () => {
    if (!ramme) {
      ramme = requestAnimationFrame(() => {
        ramme = 0
        oppdater()
      })
    }
  }, { passive: true })
  addEventListener("resize", oppdater)
  oppdater()
}
history.scrollRestoration = "manual"

// OVERGANGEN. Hvert hode får --fx og --fy (avstanden til midten av klyngen), --x (hvor langt til høyre det står, 0 til 1)
// og --forsink (de nærmeste midten først). Bare «buketten» trenger de to første. De tre hodene fra knappen står ved siden
// av hverandre (--kx) og nikker i hver sin takt (--kd), som i knappen.
const KNAPPEHODER = ["lavender-scoop", "candy-scoop", "banana-scoop"]
const maal = () => {
  const r = klynge.getBoundingClientRect()
  const cx = r.left + r.width / 2
  const cy = r.top + r.height * 0.45
  const hoder = [...klynge.querySelectorAll("li:not([hidden])")].map((li) => {
    const b = li.getBoundingClientRect()
    const x = b.left + b.width / 2
    const y = b.top + b.height / 2
    return { li, x, y, b, d: Math.hypot(cx - x, cy - y) }
  })
  const lengst = Math.max(1, ...hoder.map((h) => h.d))
  for (const { li, x, y, b, d } of hoder) {
    const k = KNAPPEHODER.indexOf(li.querySelector(".treff").dataset.sort)
    li.style.setProperty("--fx", `${(cx - x).toFixed(1)}px`)
    li.style.setProperty("--fy", `${(cy - y).toFixed(1)}px`)
    li.style.setProperty("--x", ((x - r.left) / r.width).toFixed(3))
    li.style.setProperty("--forsink", `${k >= 0 ? 200 : Math.round(320 + (d / lengst) * 420)}ms`)
    if (k >= 0) {
      li.style.setProperty("--kx", `${((k - 1) * b.width * 0.42).toFixed(1)}px`)
      li.style.setProperty("--kd", `${-k * 1.1}s`)
    }
  }
}

let ferdigTid = 0
let inviterTid = 0
const ser = new IntersectionObserver(
  (treff) => {
    if (treff.some((t) => t.isIntersecting)) {
      ser.disconnect()
      spill()
    }
  },
  { threshold: 0.3 }
)
// Står klyngen allerede i bildet (lenke rett til #planter, eller man har lastet siden på nytt der), spilles ingenting.
const forbered = () => {
  clearTimeout(ferdigTid)
  clearTimeout(inviterTid)
  klynge.classList.remove("foer", "spiller", "ferdig", "inviter")
  maal()
  const r = klynge.getBoundingClientRect()
  if (r.top < innerHeight && r.bottom > 0) {
    klynge.classList.add("ferdig")
    return
  }
  klynge.classList.add("foer")
  ser.observe(klynge)
}
const spill = () => {
  maal()
  klynge.classList.remove("foer")
  klynge.classList.add("spiller")
  ferdigTid = setTimeout(ferdig, rolig ? 800 : 2200)
}
const ferdig = () => {
  clearTimeout(ferdigTid)
  ser.disconnect()
  klynge.classList.remove("foer", "spiller")
  klynge.classList.add("ferdig")
  // Har ingen valgt noe litt etter overgangen, nikker hodene én gang, ett og ett.
  inviterTid = setTimeout(() => {
    if (!valgt && !rolig) {
      klynge.classList.add("inviter")
      inviterTid = setTimeout(() => klynge.classList.remove("inviter"), 2400)
    }
  }, 900)
}
// Den som trykker eller skriver mens overgangen går, får alt på plass med en gang.
const avbryt = () => {
  if (klynge.matches(".foer, .spiller")) {
    ferdig()
  }
}
klynge.addEventListener("pointerdown", avbryt)
felt.addEventListener("input", avbryt)

// KORTET
const stor = (tekst) => tekst.charAt(0).toUpperCase() + tekst.slice(1)
const fyll = (knapp) => {
  const handle = knapp.dataset.sort
  const navn = knapp.querySelector("b").textContent
  const farge = knapp.querySelector("span").textContent
  const sort = SORTER[handle]
  const bonder = sort
    ? sort.bonder
        .map((id) => {
          const b = BONDER[id]
          const ansikt = b.bilde
            ? `<span class="ansikt"><img src="${b.bilde}" alt="" style="${b.utsnitt}"></span>`
            : `<span class="ansikt tegnet"><i></i></span>`
          return `<li><a class="pil" href="#bonder">${ansikt}<span><b>${b.merke}</b>${b.navn}, ${b.sted}</span></a></li>`
        })
        .join("")
    : ""
  kort.innerHTML = `
    <span class="grep" aria-hidden="true"></span>
    <button class="lukk" type="button" aria-label="Lukk"></button>
    <img class="sortbilde" src="assets/sorter/${handle}.webp" alt="${navn}, ${farge}">
    <h3 id="kortnavn">${navn}</h3>
    <p class="sortom">${stor(farge)} · Scabiosa</p>
    ${sort
      ? `<p class="dyrkes">Dyrkes av</p><ul class="dyrkere">${bonder}</ul><p class="sortneste"><a class="pil" href="#bonder">${sort.neste}</a></p>`
      : `<p class="dyrkes">Ingen bonde selger den her ennå</p><p class="ingenbonde">Følg sorten, så får du e-post når et dropp med den åpner.</p><p class="sortneste"><a class="pil" href="#bonder">Se ${navn} og følg den</a></p>`}`
  return sort ? `${navn} er valgt. Dyrkes av ${sort.bonder.map((id) => BONDER[id].merke).join(" og ")}.` : `${navn} er valgt. Ingen bonde selger den her ennå.`
}
const si = (tekst) => {
  melding.textContent = ""
  requestAnimationFrame(() => {
    melding.textContent = tekst
  })
}

// Mobil B: kortet rett under hodet man trykket på. (Over hodet dekket det søkefeltet, så det står alltid under.)
const plasserVed = (knapp, flytt) => {
  const ramme = inn.getBoundingClientRect()
  const h = knapp.querySelector("img").getBoundingClientRect()
  const kh = kort.offsetHeight
  const y = h.bottom - ramme.top + 12
  if (!flytt) {
    kort.style.transition = "none"
  }
  kort.style.setProperty("--kort-y", `${Math.round(y)}px`)
  kort.style.setProperty("--nebb-x", `${Math.round(Math.min(Math.max(h.left + h.width / 2 - ramme.left, 34), ramme.width - 34))}px`)
  if (!flytt) {
    void kort.offsetWidth
    kort.style.transition = ""
  }
  // Går kortet ut av skjermen, rulles siden akkurat nok til at det synes, men aldri så langt at hodet havner under linjen øverst.
  const bunn = h.bottom + 12 + kh
  if (bunn > innerHeight - 12) {
    scrollBy({ top: Math.min(bunn - innerHeight + 16, h.top - 70), behavior: glid })
  }
}
// Mobil A: arket dekker nedre del av skjermen. Siden rulles så hele klyngen står over arket hvis den får plass,
// og ellers så hodet man trykket på gjør det. Står den der allerede, rulles ingenting.
const holdOverArket = (knapp) => {
  const k = klynge.getBoundingClientRect()
  const h = knapp.querySelector("img").getBoundingClientRect()
  const grense = innerHeight - kort.offsetHeight - 8
  let dy = k.bottom > grense ? Math.min(k.bottom - grense, k.top - 64) : 0
  if (h.bottom - dy > grense) {
    dy = h.bottom - grense
  }
  if (dy > 4) {
    scrollBy({ top: dy, behavior: glid })
  }
}

const velg = (knapp) => {
  if (valgt === knapp) {
    lukk()
    return
  }
  avbryt()
  clearTimeout(inviterTid)
  klynge.classList.remove("inviter")
  const varApen = kort.classList.contains("apen")
  valgt?.setAttribute("aria-pressed", "false")
  knapp.setAttribute("aria-pressed", "true")
  valgt = knapp
  const tekst = fyll(knapp)
  inn.classList.add("harvalg")
  venterne.forEach((v) => v.classList.remove("tilbake"))
  kort.classList.remove("ny")
  void kort.offsetWidth
  kort.classList.add("ny")
  if (smal.matches && rot.dataset.mobil === "ved") {
    plasserVed(knapp, varApen)
  }
  kort.classList.add("apen")
  if (smal.matches && rot.dataset.mobil === "ark") {
    rot.classList.add("arkapent")
    requestAnimationFrame(() => holdOverArket(knapp))
  }
  si(tekst)
}
const lukk = (fokus = true) => {
  if (!valgt) {
    return
  }
  const forrige = valgt
  const varInni = kort.contains(document.activeElement)
  forrige.setAttribute("aria-pressed", "false")
  valgt = null
  kort.classList.remove("apen", "ny")
  inn.classList.remove("harvalg")
  rot.classList.remove("arkapent")
  venterne.forEach((v) => v.classList.add("tilbake"))
  if (fokus && varInni) {
    forrige.focus({ preventScroll: true })
  }
  si("Kortet er lukket. Ingen blomst er valgt.")
}

klynge.addEventListener("click", (e) => {
  const knapp = e.target.closest(".treff")
  if (knapp) {
    velg(knapp)
  }
})
kort.addEventListener("click", (e) => {
  if (e.target.closest(".lukk")) {
    lukk()
  }
})
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && valgt) {
    lukk()
  }
})
// Mobil B: et trykk utenfor kortet og blomstene lukker det.
document.addEventListener("click", (e) => {
  if (valgt && smal.matches && rot.dataset.mobil === "ved" && !e.target.closest(".sortkort, .treff, .styring")) {
    lukk(false)
  }
})
// Mobil A: arket lukkes når klyngen er rullet ut av skjermen, så det ikke blir liggende over neste kapittel.
new IntersectionObserver((treff) => {
  if (!treff[0].isIntersecting && valgt && smal.matches && rot.dataset.mobil === "ark") {
    lukk(false)
  }
}).observe(klynge)
// Mobil A: dra arket ned for å lukke det.
let dra = null
kort.addEventListener("pointerdown", (e) => {
  if (e.target.closest(".grep")) {
    dra = { y: e.clientY, dy: 0 }
    kort.classList.add("drar")
    kort.setPointerCapture(e.pointerId)
  }
})
kort.addEventListener("pointermove", (e) => {
  if (dra) {
    dra.dy = Math.max(0, e.clientY - dra.y)
    kort.style.setProperty("--dra", `${dra.dy}px`)
  }
})
const slipp = () => {
  if (dra) {
    kort.classList.remove("drar")
    kort.style.removeProperty("--dra")
    if (dra.dy > 70) {
      lukk()
    }
    dra = null
  }
}
kort.addEventListener("pointerup", slipp)
kort.addEventListener("pointercancel", slipp)
smal.addEventListener("change", () => lukk(false))

// SØKET: navn, farge og slekt, og fargeknappene. Enkelt, bare så skissen kan prøves.
const filtrer = () => {
  const ord = felt.value.trim().toLowerCase()
  let n = 0
  for (const li of klynge.children) {
    const k = li.querySelector(".treff")
    const tekst = `${k.textContent} scabiosa`.toLowerCase()
    const passer = (!farge || k.dataset.grupper.split(" ").includes(farge)) && ord.split(/\s+/).every((o) => tekst.includes(o))
    li.hidden = !passer
    n += passer ? 1 : 0
  }
  antall.textContent = n ? `${n} ${n === 1 ? "sort" : "sorter"}` : "Ingen treff"
  ingentreff.hidden = n > 0
  ingentreff.querySelector("b").textContent = `Ingen sorter passer til «${ord || farge}».`
}
felt.addEventListener("input", filtrer)
fargeknapper.forEach((b) =>
  b.addEventListener("click", () => {
    avbryt()
    farge = b.dataset.farge
    fargeknapper.forEach((a) => a.setAttribute("aria-pressed", String(a === b)))
    filtrer()
  })
)
document.querySelector(".sokefelt").addEventListener("submit", (e) => {
  e.preventDefault()
  const forste = klynge.querySelector("li:not([hidden]) .treff")
  if (forste) {
    velg(forste)
  }
})

// SPILL AV IGJEN: alt tilbake til start, øverst på siden.
const spillAv = () => {
  lukk(false)
  melding.textContent = ""
  venterne.forEach((v) => v.classList.remove("tilbake"))
  felt.value = ""
  farge = ""
  fargeknapper.forEach((a) => a.setAttribute("aria-pressed", String(a.dataset.farge === "")))
  filtrer()
  scrollTo({ top: 0, behavior: "instant" })
  if (!rolig) {
    oppdater()
    toppen.classList.remove("spirer")
    void toppen.offsetWidth
    toppen.classList.add("spirer")
  }
  requestAnimationFrame(forbered)
}
document.getElementById("igjen").addEventListener("click", spillAv)

// Vinduet kan ha endret bredde mens overgangen venter.
addEventListener("resize", () => {
  if (klynge.classList.contains("foer")) {
    maal()
  }
})
forbered()

// For skjermbildene: lar et skript stoppe overgangen midt i.
window.favoritt = { spillAv, spill, velg: (handle) => velg(klynge.querySelector(`[data-sort="${handle}"]`)), lukk }
