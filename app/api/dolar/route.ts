import { NextResponse } from "next/server"

// Official dollar rate, fetched server-side and cached: every visitor used to call dolarapi.com
// from the browser on each page load. The rate changes at most a few times a day.
const REVALIDATE_SECONDS = 1800

export async function GET() {
  try {
    const response = await fetch("https://dolarapi.com/v1/dolares/oficial", {
      next: { revalidate: REVALIDATE_SECONDS },
    })
    if (!response.ok) throw new Error(`dolarapi responded ${response.status}`)
    const { venta } = await response.json()
    return NextResponse.json(
      { venta },
      { headers: { "Cache-Control": `public, s-maxage=${REVALIDATE_SECONDS}, stale-while-revalidate=3600` } }
    )
  } catch (error) {
    console.error("Error fetching dollar rate:", error)
    return NextResponse.json({ error: "No se pudo obtener la cotización" }, { status: 502 })
  }
}
