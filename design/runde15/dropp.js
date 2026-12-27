// Skissen: velgeren nederst og menyknappen. Tilstanden settes allerede i <head>, før siden tegnes.
// Uten JavaScript vises tilstanden «flere», og alt står i ro.

const rot = document.documentElement
const tilstand = rot.dataset.tilstand

// Den valgte tilstanden er merket, og lenkene til de andre retningene beholder den.
for (const lenke of document.querySelectorAll("[data-tilstand-lenke]")) {
  if (lenke.dataset.tilstandLenke === tilstand) {
    lenke.setAttribute("aria-current", "true")
  }
}
for (const lenke of document.querySelectorAll("[data-retning]")) {
  lenke.search = `?tilstand=${tilstand}`
}

// Menyen på mobil.
const knapp = document.querySelector(".menyknapp")
const meny = document.getElementById("meny")
knapp?.addEventListener("click", () => {
  const apen = meny.classList.toggle("apen")
  knapp.setAttribute("aria-expanded", String(apen))
})
