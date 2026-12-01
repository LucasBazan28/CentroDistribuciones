import { NextResponse } from "next/server"
import { requireAdmin } from "@/lib/requireAdmin"

export const dynamic = "force-dynamic"

const PAGE = 1000 // Supabase returns at most 1000 rows per request

// Line items with what the articles section needs from their sale and article.
const SELECT_ITEMS =
  "venta_id, articulo_id, descripcion, cantidad, subtotal_ars, ventas(fecha, tipo, dolar, cliente_id, neto_usd), articulos(referencia, marcas(nombre), categorias(nombre))"

// Error codes when the ventas_items table does not exist yet (migration v4 not run).
const TABLA_INEXISTENTE = ["42P01", "PGRST205", "PGRST200"]

type Supabase = Awaited<ReturnType<typeof requireAdmin>>["supabase"]

// Every row of a table, 1000 at a time (Supabase's per-request cap).
async function fetchAll(supabase: Supabase, table: string, columns: string) {
  const rows: Record<string, unknown>[] = []
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase.from(table).select(columns).order("id").range(from, from + PAGE - 1)
    if (error) return { rows, error }
    rows.push(...(data as unknown as Record<string, unknown>[]))
    if (data.length < PAGE) return { rows, error: null }
  }
}

// GET /api/ventas/dashboard -> every sale (only the fields the dashboard needs), every client and every sale line.
// The three tables are independent, so they are downloaded in parallel instead of one after another.
export async function GET() {
  const { supabase, errorResponse } = await requireAdmin()
  if (errorResponse) return errorResponse

  const [ventas, clientes, items] = await Promise.all([
    fetchAll(supabase, "ventas", "fecha, tipo, neto_ars, neto_usd, cliente_id"),
    fetchAll(supabase, "clientes", "id, razon_social, cuit"),
    fetchAll(supabase, "ventas_items", SELECT_ITEMS),
  ])

  const itemsHabilitados = !(items.error && TABLA_INEXISTENTE.includes(items.error.code))
  const error = ventas.error ?? clientes.error ?? (itemsHabilitados ? items.error : null)
  if (error) {
    console.error("Database error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({
    ventas: ventas.rows,
    clientes: clientes.rows,
    items: itemsHabilitados ? items.rows : [],
    itemsHabilitados,
  })
}
