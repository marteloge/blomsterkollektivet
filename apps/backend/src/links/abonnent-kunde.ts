import { defineLink } from "@medusajs/framework/utils"
import CustomerModule from "@medusajs/medusa/customer"
import FolgingModule from "../modules/folging"

// En abonnent og en kundekonto med samme adresse er samme person, men bare når kontoen har bevist adressen: ved
// innlogging med Google eller lenke på e-post, eller med lenken «Koble varslene til kontoen din»
// (src/workflows/folging/kobling.ts og abonnentForKunde i src/workflows/folging/felles.ts). Medusa sjekker ikke
// adressen når en konto lages. Én til én.
export default defineLink(FolgingModule.linkable.abonnent, CustomerModule.linkable.customer)
