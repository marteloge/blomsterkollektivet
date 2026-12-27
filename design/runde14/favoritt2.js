// RUNDE 14, ANDRE OMGANG: skriptet til favoritt2-*.html. Toppen, «Buketten åpner seg» og arket på mobil er som i
// favoritt.js fra første omgang (den filen er ikke endret). Nytt: hodene er lenker til sortsiden uten skript, og på stor
// skjerm vises den valgte blomsten i én av tre visninger (data-visning på <html>): glir, skyv eller scene.
// Adressen kan bytte forslag (?visning=glir|skyv|scene), vise rolig bevegelse (?rolig=1) og 60 hoder (?mange=1).
// Bare for skissene: i butikken hører dette hjemme i hvem-dyrker.tsx og landingskript.tsx (se favoritt2.html).

const rot = document.documentElement
const rolig = rot.classList.contains("rolig")
const smal = matchMedia("(max-width: 900px)")
const glid = rolig ? "instant" : "smooth"
const sok = new URLSearchParams(location.search)

// Bøndene og hva som står om hver sort, slik butikken viste det 2026-12-27 (localhost:8100, testdata).
const BONDER = {
  byen: { merke: "Blomster i Byen", navn: "Marte", sted: "Stavanger", bilde: "assets/folk/marte.jpg", utsnitt: "--fokus:47% 32%;--zoom:1.7" },
  test: { merke: "Testgården", navn: "Test Bonde", sted: "Stavanger" },
}
const SORTER = {
  "banana-scoop": { bonder: ["byen", "test"], dropp: "Scoop" },
  "bon-bon-scoop-punch": { bonder: ["test"] },
  "candy-scoop": { bonder: ["test"], dropp: "Kassetest vinter" },
  "focal-scoop-white": { bonder: ["byen", "test"], dropp: "Scoop" },
  "lavender-scoop": { bonder: ["test"], dropp: "Kassetest vinter" },
  "red-velvet-scoop": { bonder: ["byen", "test"], dropp: "Scoop" },
}

const toppen = document.getElementById("toppen")
const fast = document.getElementById("fast")
const klynge = document.querySelector(".treffliste")
const inn = document.querySelector(".bibliotekinn")
const kort = document.getElementById("sortkort")
const visning = document.getElementById("visning")
const storbilde = visning.querySelector(".storbilde")
const vtekst = visning.querySelector(".vtekst")
const stripe = visning.querySelector(".stripe")
const teller = visning.querySelector(".teller")
const forrigeKnapp = visning.querySelector(".forrige")
const nesteKnapp = visning.querySelector(".neste")
const melding = document.getElementById("melding")
const felt = document.getElementById("sokeord")
const antall = document.querySelector(".antall")
const ingentreff = document.querySelector(".ingentreff")
const fargeknapper = [...document.querySelectorAll(".farger button")]
const type = () => rot.dataset.visning
let valgt = null
let farge = ""

// 60 hoder, for å se hvordan klyngen og visningen tåler mange sorter. Kopier av de 13.
if (sok.get("mange") === "1") {
  const mal = [...klynge.children]
  for (let i = mal.length; i < 60; i++) {
    const kopi = mal[i % mal.length].cloneNode(true)
    kopi.classList.remove("knappehode")
    kopi.style.setProperty("--i", i)
    klynge.append(kopi)
  }
  antall.textContent = "60 sorter"
}
// Jevne rader i full bredde: høyst ni per rad, og like mange i hver.
const n = klynge.children.length
klynge.style.setProperty("--per-bred", Math.ceil(n / Math.ceil(n / 9)))

const hoder = () => [...klynge.querySelectorAll(".treff")]
const synlige = () => hoder().filter((h) => !h.parentElement.hidden)
// Lenkene til sortsiden blir knapper når skriptet er der.
for (const h of hoder()) {
  h.setAttribute("role", "button")
  h.setAttribute("aria-pressed", "false")
  h.setAttribute("aria-controls", "visning sortkort")
}

// TOPPEN, som i butikken.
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

// BUKETTEN ÅPNER SEG, som i første omgang.
const KNAPPEHODER = ["lavender-scoop", "candy-scoop", "banana-scoop"]
const maal = () => {
  const r = klynge.getBoundingClientRect()
  const cx = r.left + r.width / 2
  const cy = r.top + r.height * 0.45
  const liste = [...klynge.querySelectorAll("li:not([hidden])")].map((li) => {
    const b = li.getBoundingClientRect()
    const x = b.left + b.width / 2
    const y = b.top + b.height / 2
    return { li, x, y, b, d: Math.hypot(cx - x, cy - y) }
  })
  const lengst = Math.max(1, ...liste.map((h) => h.d))
  for (const { li, x, y, b, d } of liste) {
    const k = li.classList.contains("knappehode") ? KNAPPEHODER.indexOf(li.querySelector(".treff").dataset.sort) : -1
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
const forbered = () => {
  clearTimeout(ferdigTid)
  clearTimeout(inviterTid)
  klynge.classList.remove("foer", "spiller", "ferdig", "inviter")
  maal()
  maalGlir()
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
  inviterTid = setTimeout(() => {
    if (!valgt && !rolig) {
      klynge.classList.add("inviter")
      inviterTid = setTimeout(() => klynge.classList.remove("inviter"), 2400)
    }
  }, 900)
}
const avbryt = () => {
  if (klynge.matches(".foer, .spiller")) {
    ferdig()
  }
}
klynge.addEventListener("pointerdown", avbryt)
felt.addEventListener("input", avbryt)

// 1. KLYNGEN GIR PLASS: hvor hvert hode står i klyngen, og hvor mye klyngen skal krympe for at panelet skal få plass.
// Klyngen beholder radene sine og blir bare mindre, så den aldri blir høyere enn i full bredde. Måles når siden lastes,
// når vinduet endrer bredde og når søket har endret hvilke hoder som står der. offsetLeft og offsetTop tar ikke med
// transform, så det kan måles også mens panelet er åpent.
const maalGlir = () => {
  if (smal.matches || type() !== "glir") {
    return
  }
  const pb = parseFloat(getComputedStyle(visning).getPropertyValue("--pb")) || 400
  const k = Math.min(1, (inn.clientWidth - pb - 40) / klynge.offsetWidth)
  klynge.style.setProperty("--k", k.toFixed(4))
  klynge.style.setProperty("--tx", `${-klynge.offsetLeft}px`)
  for (const li of klynge.children) {
    li.style.setProperty("--lx", `${li.offsetLeft}px`)
    li.style.setProperty("--ly", `${li.offsetTop}px`)
  }
}

// 3. BLOMSTEN LØFTES FRAM: hodene nærmest den valgte trekker seg tilbake først.
const settAvstand = (knapp) => {
  const m = knapp.getBoundingClientRect()
  const liste = [...klynge.children].map((li) => {
    const b = li.getBoundingClientRect()
    return [li, Math.hypot(b.left - m.left, b.top - m.top)]
  })
  const lengst = Math.max(1, ...liste.map(([, d]) => d))
  liste.forEach(([li, d]) => li.style.setProperty("--avstand", (d / lengst).toFixed(3)))
}

// INNHOLDET om en sort.
const stor = (tekst) => tekst.charAt(0).toUpperCase() + tekst.slice(1)
const om = (knapp) => {
  const handle = knapp.dataset.sort
  return { handle, navn: knapp.querySelector("b").textContent, farge: knapp.querySelector("span").textContent, sort: SORTER[handle], href: knapp.getAttribute("href") }
}
const bonderHtml = (sort) =>
  sort.bonder
    .map((id) => {
      const b = BONDER[id]
      const ansikt = b.bilde ? `<span class="ansikt"><img src="${b.bilde}" alt="" style="${b.utsnitt}"></span>` : `<span class="ansikt tegnet"><i></i></span>`
      return `<li><a class="pil" href="#bonder">${ansikt}<span><b>${b.merke}</b>${b.navn}, ${b.sted}</span></a></li>`
    })
    .join("")
const beskriv = (knapp) => {
  const { navn, sort } = om(knapp)
  return sort ? `${navn} er valgt. Dyrkes av ${sort.bonder.map((id) => BONDER[id].merke).join(" og ")}.` : `${navn} er valgt. Ingen bonde selger den her ennå.`
}
// Stor skjerm: navnet, farge og slekt, bøndene, droppet som knapp og lenken til sortsiden.
const fyllVisning = (knapp) => {
  const { handle, navn, farge, sort, href } = om(knapp)
  storbilde.src = `assets/sorter/${handle}.webp`
  storbilde.alt = `${navn}, ${farge}`
  vtekst.innerHTML = `
    <h3 id="vnavn" tabindex="-1">${navn}</h3>
    <p class="sortom">${stor(farge)} · Scabiosa</p>
    ${sort
      ? `<p class="dyrkes">Dyrkes av</p><ul class="dyrkere">${bonderHtml(sort)}</ul>
         <p class="handling">${sort.dropp ? `<a class="knapp" href="#bonder">Bestill i droppet ${sort.dropp}</a>` : ""}<a class="pil" href="${href}">Se ${navn} i plantebiblioteket</a></p>`
      : `<p class="dyrkes">Ingen bonde selger den her ennå</p><p class="ingenbonde">Følg sorten, så får du e-post når et dropp med den åpner.</p>
         <p class="handling"><a class="pil" href="${href}">Se ${navn} og følg den</a></p>`}`
}
// Mobil: kortet i arket, som i første omgang.
const fyllKort = (knapp) => {
  const { handle, navn, farge, sort, href } = om(knapp)
  kort.innerHTML = `
    <span class="grep" aria-hidden="true"></span>
    <button class="lukk" type="button" aria-label="Lukk"></button>
    <img class="sortbilde" src="assets/sorter/${handle}.webp" alt="${navn}, ${farge}">
    <h3 id="kortnavn">${navn}</h3>
    <p class="sortom">${stor(farge)} · Scabiosa</p>
    ${sort
      ? `<p class="dyrkes">Dyrkes av</p><ul class="dyrkere">${bonderHtml(sort)}</ul><p class="sortneste"><a class="pil" href="#bonder">${sort.dropp ? `Bestill i droppet ${sort.dropp}` : `Se ${navn} i plantebiblioteket`}</a></p>`
      : `<p class="dyrkes">Ingen bonde selger den her ennå</p><p class="ingenbonde">Følg sorten, så får du e-post når et dropp med den åpner.</p><p class="sortneste"><a class="pil" href="${href}">Se ${navn} og følg den</a></p>`}`
}
// Telleren, pilene og stripen. Er den valgte filtrert bort, står den i visningen til man velger en annen, og pilene går
// til første og siste treff.
const oppdaterBla = () => {
  const liste = synlige()
  const i = liste.indexOf(valgt)
  teller.textContent = i >= 0 ? `${i + 1} av ${liste.length}` : `${liste.length} treff`
  forrigeKnapp.disabled = i === 0 || !liste.length
  nesteKnapp.disabled = (i >= 0 && i === liste.length - 1) || !liste.length
  // Står fokus på en pil som nettopp ble slått av (første eller siste), flyttes det til den andre pilen.
  if (document.activeElement === forrigeKnapp && forrigeKnapp.disabled) {
    nesteKnapp.focus()
  } else if (document.activeElement === nesteKnapp && nesteKnapp.disabled) {
    forrigeKnapp.focus()
  }
  const nabo = (r) => (i >= 0 ? liste[i + r] : r > 0 ? liste[0] : liste.at(-1))
  forrigeKnapp.setAttribute("aria-label", nabo(-1) ? `Forrige blomst: ${om(nabo(-1)).navn}` : "Forrige blomst")
  nesteKnapp.setAttribute("aria-label", nabo(1) ? `Neste blomst: ${om(nabo(1)).navn}` : "Neste blomst")
  if (type() === "skyv") {
    stripe.innerHTML = liste
      .map((h, j) => `<button type="button" data-nr="${j}" aria-label="${om(h).navn}"${h === valgt ? ' aria-current="true"' : ""}><img src="assets/sorter/${h.dataset.sort}.webp" alt=""></button>`)
      .join("")
    // Den valgte midt i stripen. Bare stripen ruller, aldri siden.
    const her = stripe.querySelector("[aria-current]")
    if (her) {
      stripe.scrollLeft += her.getBoundingClientRect().left - stripe.getBoundingClientRect().left - stripe.clientWidth / 2 + her.offsetWidth / 2
    }
  }
}

// DELT ELEMENT: en kopi av hodet flyr fra klyngen til bildet i visningen, eller tilbake. Bare transform.
const fly = (src, fra, til, ferdigFn) => {
  const kopi = document.createElement("img")
  kopi.src = src
  kopi.alt = ""
  kopi.className = "flyr"
  Object.assign(kopi.style, { left: `${fra.left}px`, top: `${fra.top}px`, width: `${fra.width}px`, height: `${fra.height}px` })
  document.body.append(kopi)
  const dx = til.left - fra.left
  const dy = til.top - fra.top
  const s = til.width / fra.width
  const a = kopi.animate(
    [
      { transform: "translate(0, 0) scale(1) rotate(0deg)" },
      { transform: `translate(${dx * 0.55}px, ${dy * 0.55 - 30}px) scale(${1 + (s - 1) * 0.6}) rotate(-5deg)`, offset: 0.55 },
      { transform: `translate(${dx}px, ${dy}px) scale(${s}) rotate(0deg)` },
    ],
    { duration: 600, easing: "cubic-bezier(.3, .7, .25, 1)" }
  )
  a.onfinish = () => {
    ferdigFn()
    kopi.remove()
  }
}
// Hvor noe står når visningen er åpen (eller lukket): klassen settes et øyeblikk uten overganger, og stedet leses av.
const maalMed = (el, apen) => {
  rot.classList.add("maaler")
  inn.classList.toggle("harvalg", apen)
  const r = el.getBoundingClientRect()
  inn.classList.toggle("harvalg", !apen)
  void inn.offsetWidth
  rot.classList.remove("maaler")
  return r
}

// VELG, BYTT OG LUKK
const si = (tekst) => {
  melding.textContent = ""
  requestAnimationFrame(() => {
    melding.textContent = tekst
  })
}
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
const velg = (knapp, retning = 0) => {
  if (valgt === knapp) {
    lukk()
    return
  }
  avbryt()
  clearTimeout(inviterTid)
  klynge.classList.remove("inviter")
  valgt?.setAttribute("aria-pressed", "false")
  knapp.setAttribute("aria-pressed", "true")
  valgt = knapp
  const tekst = beskriv(knapp)

  if (smal.matches) {
    fyllKort(knapp)
    kort.classList.remove("ny")
    void kort.offsetWidth
    kort.classList.add("ny", "apen")
    rot.classList.add("arkapent")
    requestAnimationFrame(() => holdOverArket(knapp))
    si(tekst)
    return
  }

  const varApen = inn.classList.contains("harvalg")
  const fra = knapp.querySelector("img").getBoundingClientRect()
  if (type() === "scene") {
    settAvstand(knapp)
  }
  fyllVisning(knapp)
  oppdaterBla()
  if (!varApen) {
    if (!rolig) {
      const til = maalMed(storbilde, true)
      storbilde.classList.add("skjult-bilde")
      knapp.classList.add("flyr-ut")
      fly(storbilde.src, fra, til, () => {
        storbilde.classList.remove("skjult-bilde")
        knapp.classList.remove("flyr-ut")
      })
    }
    inn.classList.add("harvalg")
  } else {
    visning.classList.remove("bytter")
    storbilde.classList.remove("fra-hoyre", "fra-venstre")
    void visning.offsetWidth
    visning.classList.add("bytter")
    if (retning || rolig || type() === "skyv") {
      storbilde.classList.add(retning < 0 ? "fra-venstre" : "fra-hoyre")
    } else {
      // Et nytt hode i klyngen: det flyr inn, og det gamle bildet viker.
      const til = storbilde.getBoundingClientRect()
      storbilde.classList.add("skjult-bilde")
      knapp.classList.add("flyr-ut")
      fly(storbilde.src, fra, til, () => {
        storbilde.classList.remove("skjult-bilde")
        knapp.classList.remove("flyr-ut")
      })
    }
  }
  // I «skyv» og «scene» er hodet man trykket på, borte eller blekt, så fokus går til navnet i visningen når den åpnes.
  // Blar man, blir fokus der det er: på pilen, eller på hodet i klyngen (da følger fokus med til det nye hodet).
  if (!varApen && type() !== "glir") {
    visning.querySelector("#vnavn").focus({ preventScroll: true })
  } else if (retning && document.activeElement?.closest?.(".treff")) {
    knapp.focus({ preventScroll: true })
  }
  si(tekst)
}
const lukk = (fokus = true) => {
  if (!valgt) {
    return
  }
  const forrige = valgt
  const varInni = visning.contains(document.activeElement) || kort.contains(document.activeElement)
  if (inn.classList.contains("harvalg") && !rolig && type() !== "glir") {
    // Bildet flyr tilbake til plassen sin i klyngen.
    const fra = storbilde.getBoundingClientRect()
    forrige.setAttribute("aria-pressed", "false")
    const til = maalMed(forrige.querySelector("img"), false)
    forrige.classList.add("flyr-ut")
    fly(storbilde.src, fra, til, () => forrige.classList.remove("flyr-ut"))
  }
  forrige.setAttribute("aria-pressed", "false")
  valgt = null
  inn.classList.remove("harvalg")
  kort.classList.remove("apen", "ny")
  rot.classList.remove("arkapent")
  if (fokus && varInni) {
    forrige.focus({ preventScroll: true })
  }
  si("Visningen er lukket. Ingen blomst er valgt.")
}
const bla = (retning) => {
  const liste = synlige()
  const i = liste.indexOf(valgt)
  const neste = i >= 0 ? liste[i + retning] : retning > 0 ? liste[0] : liste.at(-1)
  if (neste) {
    velg(neste, retning)
  }
}

klynge.addEventListener("click", (e) => {
  const knapp = e.target.closest(".treff")
  if (knapp) {
    e.preventDefault()
    velg(knapp)
  }
})
klynge.addEventListener("keydown", (e) => {
  if (e.key === " " && e.target.closest(".treff")) {
    e.preventDefault()
    velg(e.target.closest(".treff"))
  }
})
visning.addEventListener("click", (e) => {
  if (e.target.closest(".lukk, .tilbake")) {
    lukk()
  } else if (e.target.closest(".forrige")) {
    bla(-1)
  } else if (e.target.closest(".neste")) {
    bla(1)
  } else if (e.target.closest(".stripe button")) {
    const ny = synlige()[Number(e.target.closest("button").dataset.nr)]
    const i = synlige().indexOf(valgt)
    velg(ny, synlige().indexOf(ny) < i ? -1 : 1)
  }
})
kort.addEventListener("click", (e) => {
  if (e.target.closest(".lukk")) {
    lukk()
  }
})
// Esc lukker. Piltastene blar når visningen er åpen og man ikke skriver i søkefeltet.
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && valgt) {
    lukk()
  } else if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && inn.classList.contains("harvalg") && !e.target.closest("input")) {
    e.preventDefault()
    bla(e.key === "ArrowLeft" ? -1 : 1)
  }
})
// Mobil: arket lukkes når klyngen er rullet ut av skjermen, og kan dras ned.
new IntersectionObserver((treff) => {
  if (!treff[0].isIntersecting && valgt && smal.matches) {
    lukk(false)
  }
}).observe(klynge)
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
smal.addEventListener("change", () => {
  lukk(false)
  maalGlir()
})

// SØKET. Mens visningen er åpen, virker det som ellers. I «skyv» er klyngen skjult bak visningen, så der går man tilbake
// til blomstene for å se treffene. I de to andre blir visningen stående, og klyngen viser treffene ved siden av.
const filtrer = () => {
  const ord = felt.value.trim().toLowerCase()
  let antallTreff = 0
  for (const li of klynge.children) {
    const k = li.querySelector(".treff")
    const tekst = `${k.textContent} scabiosa`.toLowerCase()
    const passer = (!farge || k.dataset.grupper.split(" ").includes(farge)) && ord.split(/\s+/).every((o) => tekst.includes(o))
    li.hidden = !passer
    antallTreff += passer ? 1 : 0
  }
  antall.textContent = antallTreff ? `${antallTreff} ${antallTreff === 1 ? "sort" : "sorter"}` : "Ingen treff"
  ingentreff.hidden = antallTreff > 0
  ingentreff.querySelector("b").textContent = `Ingen sorter passer til «${ord || farge}».`
  if (inn.classList.contains("harvalg")) {
    if (type() === "skyv") {
      lukk(false)
    } else {
      oppdaterBla()
    }
  }
  maalGlir()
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
  const forste = synlige()[0]
  if (forste) {
    velg(forste)
  }
})

// SPILL AV IGJEN: alt tilbake til start, øverst på siden.
const spillAv = () => {
  lukk(false)
  melding.textContent = ""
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
addEventListener("resize", () => {
  if (klynge.classList.contains("foer")) {
    maal()
  }
  maalGlir()
})
forbered()

// For skjermbildene.
window.favoritt = { spillAv, velg: (handle) => velg(klynge.querySelector(`[data-sort="${handle}"]`)), lukk, bla }
