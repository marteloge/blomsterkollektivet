import { model } from "@medusajs/framework/utils"

// KONTOKOBLING: en kundekonto som vil styre varslene til adressen sin, men ikke har bevist at adressen er hennes.
// Medusa sjekker ikke adressen når en konto lages, så kontoen kobles til abonnenten først når hun trykker på lenken
// i e-posten «Koble varslene til kontoen din» (src/workflows/folging/kobling.ts), eller logger inn med Google eller
// med lenke på e-post.
// sendt_at er siste gang lenken ble sendt. Lenken er signert med den, så en ny lenke gjør de gamle ugyldige.
const Kontokobling = model.define("kontokobling", {
  id: model.id({ prefix: "kobl" }).primaryKey(),
  kunde_id: model.text().unique(),
  epost: model.text(),
  sendt_at: model.dateTime(),
  bekreftet_at: model.dateTime().nullable(),
})

export default Kontokobling
