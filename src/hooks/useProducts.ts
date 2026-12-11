import { useEffect, useState } from 'react'
import { key, load, type Product } from '../inventory'

export function useProducts(session: string | null) {
  const [products, setProducts] = useState<Product[]>(load)
  const [online, setOnline] = useState(false)
  const [loading, setLoading] = useState(false)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (!session) return
    let active = true
    setLoading(true)
    fetch('/api/products')
      .then(async response => {
        if (!response.ok) throw new Error('Banco indisponível')
        return response.json() as Promise<Record<string, Product> | null>
      })
      .then(data => {
        if (!active) return
        const items = data ? Object.values(data) : []
        setProducts(items)
        setOnline(true)
        setNotice('Conectado ao Firebase. Os dados anteriores deste navegador não foram importados automaticamente.')
      })
      .catch(() => {
        if (!active) return
        setProducts(load())
        setOnline(false)
        setNotice('Banco indisponível. Você está vendo apenas os dados deste navegador; eles não estão sincronizados.')
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [session])

  async function saveProduct(product: Product) {
    if (online) {
      const response = await fetch('/api/products', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(product),
      })
      if (!response.ok) throw new Error('Não foi possível salvar no Firebase. Tente novamente.')
    }
    if (!online) {
      const next = products.some(item => item.id === product.id)
        ? products.map(item => item.id === product.id ? product : item)
        : [product, ...products]
      try { localStorage.setItem(key, JSON.stringify(next)) }
      catch { throw new Error('Não foi possível salvar neste navegador.') }
      setProducts(next)
      return
    }
    setProducts(current => current.some(item => item.id === product.id)
      ? current.map(item => item.id === product.id ? product : item)
      : [product, ...current])
  }

  return { products, saveProduct, notice, online, loading }
}
