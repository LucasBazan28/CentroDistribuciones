// Server-side catalog queries (Server Components only; client code uses productHelpers.ts)
import { cache } from "react"
import { supabasePublic } from "@/lib/supabasePublic"

const PRODUCT_COLUMNS =
  "id, referencia, descripcion, precio_unitario, precio_venta, moneda_id, stock, categoria_id, marca_id, grupo_descuento_id, imageURL, iva, observacion, marcas(nombre), grupo_descuento(nombre, descuento), categorias(nombre), unidad_medida(nombre)"

/**
 * Fetches a single product by ID directly from Supabase.
 * Wrapped in cache() so generateMetadata and the page share one query per request; uses the
 * cookie-less client so the product page can be statically cached and revalidated.
 */
export const fetchProductById = cache(async (id: number): Promise<any> => {
  const { data, error } = await supabasePublic
    .from("articulos")
    .select(`${PRODUCT_COLUMNS}, unidad_medida_id`)
    .eq("id", id)
    .eq("activo", true)
    .maybeSingle()

  if (error) {
    console.error(`Error fetching product ${id}:`, error)
    return null
  }
  return data || null
})

/**
 * Fetches products related to a given product (same category first, then same brand).
 * Both lookups are independent, so they run in parallel.
 */
export async function fetchRelatedProducts(product: any, limit: number = 4): Promise<any[]> {
  // limit + 1 so there are still `limit` results after excluding the product itself
  const related = (column: "categoria_id" | "marca_id") =>
    product[column]
      ? supabasePublic
          .from("articulos")
          .select(PRODUCT_COLUMNS)
          .eq(column, product[column])
          .eq("activo", true)
          .neq("id", product.id)
          .limit(limit)
      : Promise.resolve({ data: [] as any[], error: null })

  try {
    const [byCategory, byBrand] = await Promise.all([related("categoria_id"), related("marca_id")])
    const seen = new Set<number>()
    return [...(byCategory.data ?? []), ...(byBrand.data ?? [])]
      .filter((p: any) => !seen.has(p.id) && seen.add(p.id))
      .slice(0, limit)
  } catch (error) {
    console.error("Error fetching related products:", error)
    return []
  }
}
