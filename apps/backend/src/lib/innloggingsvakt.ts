import {
  getAuthContextFromJwtToken,
  isTokenIssuedBeforeCredentialsUpdate,
  type MedusaNextFunction,
  type MedusaRequest,
  type MedusaResponse,
} from "@medusajs/framework/http"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"

// VAKTENE RUNDT INNLOGGINGEN (src/api/middlewares.ts). Se også src/lib/innlogging.ts.

// Bevis laget med et passord som er byttet siden, gjelder ikke. Medusa sjekker password_updated_at bare for økter og i
// /auth/token/refresh, ikke for bearer-bevis, som er det butikken bruker (de varer et døgn). Uten denne kunne den som
// laget en konto med passord på en annen sin adresse, fortsatt bruke kontoen etter at eieren koblet Google eller lenke
// til den og passordet ble gjort ubrukelig (src/workflows/konto/innlogging.ts), eller etter «Glemt passord».
// Beviset kontrolleres som i Medusas authenticate. Uten bevis, med et bevis som ikke kan leses eller ikke er laget med
// emailpass (Google, lenke), slipper forespørselen videre uten oppslag, og authenticate avgjør resten. Kjent tak: ett
// oppslag i databasen per forespørsel med passordbevis. Blir det for mye, kan password_updated_at legges i
// mellomlageret per identitet.
export async function avvisBevisFraForPassordbytte(req: MedusaRequest, res: MedusaResponse, next: MedusaNextFunction) {
  const autorisasjon = req.headers.authorization
  if (!autorisasjon?.toLowerCase().startsWith("bearer ")) {
    return next()
  }
  const { http } = req.scope.resolve(ContainerRegistrationKeys.CONFIG_MODULE).projectConfig
  const bevis = getAuthContextFromJwtToken(
    autorisasjon,
    http.jwtSecret!,
    ["bearer"],
    ["*"],
    http.jwtPublicKey,
    http.jwtVerifyOptions ?? http.jwtOptions
  )
  if (bevis?.auth_provider !== "emailpass" || !bevis.auth_identity_id) {
    return next()
  }
  const auth = req.scope.resolve(Modules.AUTH)
  const [identitet] = await auth.listProviderIdentities(
    { auth_identity_id: bevis.auth_identity_id, provider: "emailpass" },
    { take: 1 }
  )
  if (
    await isTokenIssuedBeforeCredentialsUpdate(auth, {
      authContext: bevis,
      authProvider: "emailpass",
      providerIdentity: identitet,
    })
  ) {
    res.status(401).json({ message: "Unauthorized" })
    return
  }
  next()
}

// Bare emailpass har passord. For de andre leverandørene (lenke, Google) er «Glemt passord», «nytt passord» og
// registrering stengt: reset-password ville sendt e-posten «Nytt passord» med en lenke som aldri kan brukes, og
// hendelsen auth.password_reset sier ikke hvilken leverandør den gjelder, så abonnenten kan ikke skille dem.
export function barePassordleverandoren(req: MedusaRequest, res: MedusaResponse, next: MedusaNextFunction) {
  if (req.params.auth_provider !== "emailpass") {
    res.status(404).json({ type: "not_found", message: "Not found" })
    return
  }
  next()
}
