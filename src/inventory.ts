export type Product = {
  id: string
  name: string
  sku: string
  barcode?: string
  category: string
  store: string
  quantity: number
  minimum: number
  price: number
}

export type Page = 'Visão geral' | 'Produtos' | 'Estoque baixo'

export const key = 'estoque-lojas-products-v1'

const examples: Product[] = [
  { id: '1', name: 'Camiseta básica premium', sku: 'CAM-001', category: 'Vestuário', store: 'Loja Centro', quantity: 124, minimum: 25, price: 79.90 },
  { id: '2', name: 'Tênis casual urbano', sku: 'TEN-024', category: 'Calçados', store: 'Loja Centro', quantity: 18, minimum: 20, price: 229.90 },
  { id: '3', name: 'Bolsa tiracolo essencial', sku: 'BOL-012', category: 'Acessórios', store: 'Loja Shopping', quantity: 42, minimum: 10, price: 159.90 },
  { id: '4', name: 'Calça jeans reta', sku: 'CAL-038', category: 'Vestuário', store: 'Loja Shopping', quantity: 8, minimum: 15, price: 189.90 },
  { id: '5', name: 'Boné clássico', sku: 'BON-006', category: 'Acessórios', store: 'Loja Centro', quantity: 65, minimum: 12, price: 69.90 },
]

export const money = (value: number) => value.toLocaleString('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

function isProduct(value: unknown): value is Product {
  if (!value || typeof value !== 'object') return false
  const product = value as Record<string, unknown>
  const strings = ['id', 'name', 'sku', 'category', 'store']
  const numbers = ['quantity', 'minimum', 'price']
  return strings.every(field => typeof product[field] === 'string') &&
    (product.barcode === undefined || typeof product.barcode === 'string') &&
    numbers.every(field => typeof product[field] === 'number' && Number.isFinite(product[field]) && (product[field] as number) >= 0)
}

export function load(): Product[] {
  try {
    const saved = localStorage.getItem(key)
    if (!saved) return examples
    const data: unknown = JSON.parse(saved)
    return Array.isArray(data) ? data.filter(isProduct) : examples
  } catch {
    return examples
  }
}

export const blank = {
  name: '',
  sku: '',
  barcode: '',
  category: '',
  store: '',
  quantity: 0,
  minimum: 0,
  price: 0,
}
