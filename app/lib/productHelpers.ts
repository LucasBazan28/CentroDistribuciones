/**
 * Fetches all active products from the API using chunking
 * First chunk: 60 products (for quick initial display)
 * Subsequent chunks: 300 products (for efficient bulk loading)
 */
export async function fetchAllProducts(onProgress?: (products: any[]) => void, searchTerm?: string) {
  try {
    let allProducts: any[] = []
    let offset = 0
    let isFirstChunk = true

    while (true) {
      // First chunk is 60 to show results quickly, subsequent chunks are 300
      const pageSize = isFirstChunk ? 60 : 300
      isFirstChunk = false

      const params = new URLSearchParams()
      params.set("public", "true")
      params.set("offset", offset.toString())
      params.set("limit", pageSize.toString())
      if (searchTerm?.trim()) {
        params.set("search", searchTerm)
      }

      const response = await fetch(`/api/articulos?${params.toString()}`)
      if (!response.ok) throw new Error("Error fetching products")

      const chunk = await response.json()
      if (!chunk || chunk.length === 0) break

      allProducts = allProducts.concat(chunk)

      // Call progress callback to update UI with newly loaded products
      if (onProgress) {
        onProgress(allProducts)
      }

      // If chunk is smaller than page size, we've reached the end
      if (chunk.length < pageSize) {
        break
      }

      offset += pageSize
    }

    return allProducts
  } catch (error) {
    console.error("Error fetching all products:", error)
    return []
  }
}

/**
 * Key that identifies a category in the filters by its name. Categories belong to a brand, so the
 * same category can exist once per brand ("Interruptores y Diferenciales" for ZOLODA and for WEG):
 * the filters merge them into one entry that matches every product of that category, whatever its brand.
 * Case, accents and extra spaces are ignored.
 */
export function categoryKey(nombre: string) {
  return nombre.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().replace(/\s+/g, " ").toLowerCase()
}

/**
 * Extracts unique categories (merged by name, see categoryKey) and brands from a list of products
 */
export function extractFilters(products: any[]) {
  const categoriesMap = new Map<string, string>()
  const brandsMap = new Map<number, string>()

  products.forEach((product) => {
    const nombre = product.categorias?.nombre?.trim()
    if (nombre) {
      const key = categoryKey(nombre)
      if (!categoriesMap.has(key)) categoriesMap.set(key, nombre)
    }
    if (product.marcas?.nombre && product.marca_id) {
      brandsMap.set(product.marca_id, product.marcas.nombre)
    }
  })

  const categories = Array.from(categoriesMap.entries())
    .map(([id, nombre]) => ({ id, nombre }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre))

  const brands = Array.from(brandsMap.entries())
    .map(([id, nombre]) => ({ id, nombre }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre))

  return { categories, brands }
}
