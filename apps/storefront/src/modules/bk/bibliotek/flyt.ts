// FLYT (FLIP) i plantebiblioteket: mål hvor blomstene står, gjør endringen, mål igjen, og la hver blomst gli fra det
// gamle stedet til det nye med transform. Samme varighet og kurve som klyngen på forsiden når den gir plass til panelet.
// Brukes når menyen og panelet åpnes og lukkes, og når et filter eller søket endres. Blomstene som blir stående, er de
// samme elementene før og etter (React beholder dem etter nøkkelen), så bildene lastes ikke på nytt.

export const VARIGHET = 620
export const KURVE = "cubic-bezier(.2, .8, .2, 1)"
// Over så mange blomster på skjermen samtidig glir de ikke, de bare bytter plass. Bare de som er synlige (pluss en
// margin) telles og animeres, så 300 sorter koster det samme som en full skjerm.
const GRENSE = 120
const MARGIN = 150

// Det som ikke er blomster, men flytter seg med dem: fanene, raden med valgte, overskriftene i fargegruppene, «Vis flere»
// og det tomme resultatet.
const BLOKKER = ".arbeidinn > :not(.treffscene), .treffene .fargebolk > h2, .treffene .resten > summary, .treffene > .tomt"

type Maaling = {
  blomster: Map<string, { rect: DOMRect; li: HTMLElement }>
  blokker: Map<Element, DOMRect>
}

const iSyne = (r: DOMRect) => r.width > 0 && r.bottom > -MARGIN && r.top < innerHeight + MARGIN

const blomster = (rot: HTMLElement) => rot.querySelectorAll<HTMLElement>(".treffene [data-sort]")

export const rolig = () => matchMedia("(prefers-reduced-motion: reduce)").matches

// Måler blomstene som er synlige nå. null: de er for mange, eller kunden vil ha lite bevegelse. Da byttes alt bare.
export const maal = (rot: HTMLElement): Maaling | null => {
  if (rolig()) {
    return null
  }
  const ut: Maaling = { blomster: new Map(), blokker: new Map() }
  for (const el of blomster(rot)) {
    const rect = el.getBoundingClientRect()
    if (!iSyne(rect)) {
      continue
    }
    if (ut.blomster.size >= GRENSE) {
      return null
    }
    const li = el.closest("li")
    if (li) {
      ut.blomster.set(el.dataset.sort ?? "", { rect, li })
    }
  }
  // En blokk uten størrelse (tom og skjult) har ikke noe sted å gli fra. Får den innhold, toner den inn.
  for (const el of rot.querySelectorAll(BLOKKER)) {
    const rect = el.getBoundingClientRect()
    if (rect.width > 0) {
      ut.blokker.set(el, rect)
    }
  }
  return ut
}

// Laget blomster som filtreres bort legges i, der de sto, for å tone og krympe ut.
const spokelag = () => {
  const finnes = document.querySelector<HTMLElement>(".bibliotek-spokelag")
  if (finnes) {
    return finnes
  }
  const lag = document.createElement("div")
  lag.className = "bibliotek-spokelag"
  lag.setAttribute("aria-hidden", "true")
  // Laget ligger utenfor siden React tegner, men stilarket trenger rotklassen for flisene.
  lag.classList.add("bibliotek")
  document.body.append(lag)
  return lag
}

// Elementet er alt tatt ut av siden, så målet er det fra før endringen. Fargene står i elementets egen stil og følger med.
const spokelse = (li: HTMLElement, rect: DOMRect) => {
  const kopi = li.cloneNode(true) as HTMLElement
  Object.assign(kopi.style, {
    left: `${rect.left}px`,
    top: `${rect.top}px`,
    width: `${rect.width}px`,
    height: `${rect.height}px`,
  })
  kopi.querySelector("[aria-current]")?.removeAttribute("aria-current")
  spokelag().append(kopi)
  const borte = () => kopi.remove()
  kopi
    .animate([{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(.88)" }], {
      duration: 220,
      easing: "ease-out",
      fill: "forwards",
    })
    .finished.then(borte, borte)
}

// Animasjonene som går nå. En ny endring midt i en flyt avbryter dem først, så alt måles der det faktisk står, og ingenting
// blir stående halvveis. Settet gjør at bare disse røres, ikke alle 300 blomstene.
const levende = new Set<Animation>()
const spill = (el: HTMLElement, rammer: Keyframe[], valg: KeyframeAnimationOptions) => {
  const animasjon = el.animate(rammer, valg)
  levende.add(animasjon)
  const ferdig = () => levende.delete(animasjon)
  animasjon.finished.then(ferdig, ferdig)
}

export const stopp = () => {
  for (const animasjon of levende) {
    animasjon.cancel()
  }
  levende.clear()
}

// Etter endringen: hver blomst glir fra der den sto. Nye toner inn litt etter at de andre har begynt å gli. Blomster
// som er borte, blir spøkelser der de sto.
export const animer = (rot: HTMLElement, foer: Maaling) => {
  stopp()
  let nye = 0
  const igjen = new Set<string>()
  for (const el of blomster(rot)) {
    const rect = el.getBoundingClientRect()
    const handle = el.dataset.sort ?? ""
    igjen.add(handle)
    if (!iSyne(rect)) {
      continue
    }
    const for_ = foer.blomster.get(handle)
    if (!for_ || !for_.li.isConnected) {
      spill(el, [{ opacity: 0, transform: "scale(.92)" }, { opacity: 1, transform: "none" }], {
        duration: 420,
        delay: 200 + Math.min(nye++, 12) * 18,
        easing: KURVE,
        fill: "backwards",
      })
      continue
    }
    const skala = for_.rect.width / rect.width
    const dx = for_.rect.left - rect.left
    const dy = for_.rect.top - rect.top
    if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5 && Math.abs(skala - 1) < 0.005) {
      continue
    }
    spill(el, [{ transform: `translate(${dx}px, ${dy}px) scale(${skala})` }, { transform: "none" }], {
      duration: VARIGHET,
      easing: KURVE,
    })
  }
  for (const [handle, { rect, li }] of foer.blomster) {
    if (!li.isConnected || !igjen.has(handle)) {
      spokelse(li, rect)
    }
  }
  for (const el of rot.querySelectorAll<HTMLElement>(BLOKKER)) {
    const for_ = foer.blokker.get(el)
    if (!for_) {
      spill(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 160, easing: "ease", fill: "backwards" })
      continue
    }
    const rect = el.getBoundingClientRect()
    const dx = for_.left - rect.left
    const dy = for_.top - rect.top
    if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) {
      continue
    }
    spill(el, [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: VARIGHET, easing: KURVE })
  }
}
