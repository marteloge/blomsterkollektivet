import { KAKE_LEVETID, LENKEKAKE, skrivLenkekake } from "@lib/bk/innlogging"
import { NextRequest } from "next/server"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"

// GET /logg-inn/lenke/<nøkkel>, lenken i e-posten. E-postprogrammer henter lenker på forhånd, så her brukes ikke
// nøkkelen. Den legges i en kake, og kunden sendes til /logg-inn/lenke, der hun logger inn med en knapp (POST).
// Da står nøkkelen heller ikke i adressefeltet når siden vises. Adressen lenken ble sendt til (?e=), følger med i kaken,
// så siden kan vise hvem hun logger inn som. Nøkkelen er base64url og dekodes ikke.
export async function GET(req: NextRequest, props: { params: Promise<{ nokkel: string }> }) {
  const { nokkel } = await props.params
  ;(await cookies()).set(LENKEKAKE, skrivLenkekake(nokkel, req.nextUrl.searchParams.get("e")), {
    maxAge: KAKE_LEVETID,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/logg-inn",
  })
  redirect("/logg-inn/lenke")
}
