// Å DRA. Brukes for delene i lista og for gårdsbildene. En strek viser hvor det havner. Virker med mus, finger og penn.
// Nær kanten ruller lista. Elementene flyttes bare med translate mens man drar; React tegner den nye rekkefølgen etterpå.

type Dra = {
  ev: PointerEvent
  handtak: HTMLElement
  kort: HTMLElement
  alle: HTMLElement[]
  sidelengs: boolean
  // Ruten som ruller, eller null når hele siden ruller (mobil).
  rullbar: HTMLElement | null
  slipp: (fra: number, til: number) => void
}

export function dra({ ev, handtak, kort, alle, sidelengs, rullbar, slipp }: Dra) {
  if (ev.button !== 0 || alle.length < 2) {
    return
  }
  // Uten dette markeres tekst mens man drar. Det tar også fokuset, så håndtaket får det her.
  ev.preventDefault()
  handtak.focus()
  handtak.setPointerCapture(ev.pointerId)
  const beholder = kort.parentElement!
  const andre = alle.filter((k) => k !== kort)
  const fra = alle.indexOf(kort)
  const strek = document.createElement("div")
  strek.className = "slippstrek" + (sidelengs ? " loddrett" : "")
  strek.hidden = true
  beholder.append(strek)
  const rull = () => (rullbar ? rullbar.scrollTop : window.scrollY)
  const x0 = ev.clientX
  const y0 = ev.clientY
  const rull0 = rull()
  let til = fra
  let igang = false

  const flytte = (m: PointerEvent) => {
    const dx = m.clientX - x0
    const dy = m.clientY - y0
    if (!igang && Math.hypot(dx, dy) < 5) {
      return
    }
    if (!igang) {
      igang = true
      kort.classList.add("drar")
      strek.hidden = false
    }
    // Rull bare når pekeren er dratt mot kanten, ellers ruller det med en gang man tar i en rad nederst.
    const kant = rullbar ? rullbar.getBoundingClientRect() : { top: 0, bottom: window.innerHeight }
    const fart = m.clientY < kant.top + 60 && dy < -10 ? -14 : m.clientY > kant.bottom - 60 && dy > 10 ? 14 : 0
    if (fart) {
      if (rullbar) {
        rullbar.scrollBy(0, fart)
      } else {
        window.scrollBy(0, fart)
      }
    }
    const rullet = rull() - rull0
    kort.style.translate = sidelengs ? `${dx}px ${dy + rullet}px` : `0 ${dy + rullet}px`
    const b = beholder.getBoundingClientRect()
    if (sidelengs) {
      let best = 0
      let avstand = Infinity
      andre.forEach((k, i) => {
        const r = k.getBoundingClientRect()
        const a = Math.hypot(r.left + r.width / 2 - m.clientX, r.top + r.height / 2 - m.clientY)
        if (a < avstand) {
          avstand = a
          best = i
        }
      })
      const r = andre[best].getBoundingClientRect()
      const etter = m.clientX > r.left + r.width / 2
      til = best + (etter ? 1 : 0)
      strek.style.left = `${(etter ? r.right + 5 : r.left - 5) - b.left}px`
      strek.style.top = `${r.top - b.top}px`
      strek.style.height = `${r.height}px`
    } else {
      til = andre.filter((k) => {
        const r = k.getBoundingClientRect()
        return r.top + r.height / 2 < m.clientY
      }).length
      const r = til < andre.length ? andre[til].getBoundingClientRect() : null
      const sist = andre[andre.length - 1].getBoundingClientRect()
      strek.style.top = `${(r ? r.top - 4 : sist.bottom + 4) - b.top}px`
    }
  }
  const slutt = () => {
    handtak.removeEventListener("pointermove", flytte)
    handtak.removeEventListener("pointerup", slutt)
    handtak.removeEventListener("pointercancel", slutt)
    kort.classList.remove("drar")
    kort.style.translate = ""
    strek.remove()
    if (igang && til !== fra) {
      slipp(fra, til)
    }
  }
  handtak.addEventListener("pointermove", flytte)
  handtak.addEventListener("pointerup", slutt)
  handtak.addEventListener("pointercancel", slutt)
}

// Flytter ett element i en liste, og gir en ny liste.
export function flyttI<T>(liste: T[], fra: number, til: number) {
  const ny = [...liste]
  const [ting] = ny.splice(fra, 1)
  ny.splice(til, 0, ting)
  return ny
}
