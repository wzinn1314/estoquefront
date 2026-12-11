type OpenFoodFactsResponse = {
  product?: { product_name?: string; product_name_pt?: string; brands?: string; categories?: string }
}

/** Consulta os catálogos públicos de alimentos, beleza e produtos gerais. */
export async function lookupProduct(barcode: string) {
  if (!/^\d{8,14}$/.test(barcode)) {
    throw new Error('Informe um código numérico com 8 a 14 dígitos.')
  }

  const response = await fetch(`https://world.openfoodfacts.org/api/v3/product/${barcode}?product_type=all&fields=product_name,product_name_pt,brands,categories`)
  if (response.status === 404) return null
  if (!response.ok) throw new Error('Não foi possível consultar o catálogo. Tente novamente.')

  const data: OpenFoodFactsResponse = await response.json()
  const name = data.product?.product_name_pt || data.product?.product_name
  const category = data.product?.categories?.split(',').map(value => value.trim()).filter(Boolean).at(-1) || ''
  return name ? { name, brand: data.product?.brands || '', category } : null
}
