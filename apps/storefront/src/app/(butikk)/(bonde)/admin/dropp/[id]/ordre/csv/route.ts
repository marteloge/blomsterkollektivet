import { getAuthHeaders } from "@lib/data/cookies"
import { NextRequest, NextResponse } from "next/server"

const HANDLE = /^[a-z0-9]+(-[a-z0-9]+)*$/

// GET /admin/dropp/<dropp>/ordre/csv?liste=ordre|pakkeliste
// Laster ned bestillingene eller plukk- og pakkelisten som CSV, som bonden selv. Medusa sjekker at droppet er hennes,
// lager filen og logger lesingen. Her sendes den bare videre.
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const liste = req.nextUrl.searchParams.get("liste") === "pakkeliste" ? "pakkeliste" : "ordre"
  if (!HANDLE.test(id)) {
    return new NextResponse(null, { status: 404 })
  }
  const svar = await fetch(
    `${process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL ?? "http://localhost:9000"}/store/bonde/dropp/${id}/${liste}?format=csv`,
    {
      headers: {
        ...(await getAuthHeaders()),
        "x-publishable-api-key": process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY ?? "",
      },
      cache: "no-store",
    }
  )
  if (!svar.ok) {
    return new NextResponse(null, { status: svar.status === 401 ? 401 : 404 })
  }
  // Bytene sendes som de er. text() ville tatt bort BOM-en Excel trenger for å lese æ, ø og å.
  return new NextResponse(await svar.arrayBuffer(), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": svar.headers.get("content-disposition") ?? `attachment; filename="${liste}-${id}.csv"`,
      "Cache-Control": "no-store",
    },
  })
}
