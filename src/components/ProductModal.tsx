import { useRef, useState, type Dispatch, type FormEvent, type SetStateAction } from 'react'
import type { Product } from '../inventory'
import { BarcodeScanner } from './BarcodeScanner'
import { lookupProduct } from '../APIs/productLookup'

type ProductForm = Omit<Product, 'id' | 'barcode'> & { barcode: string }
type ProductModalProps = {
  editing: string | null
  form: ProductForm
  setForm: Dispatch<SetStateAction<ProductForm>>
  error: string
  onClose: () => void
  onSave: (event: FormEvent) => void
  products: Product[]
  saving: boolean
}

export function ProductModal({ editing, form, setForm, error, onClose, onSave, products, saving }: ProductModalProps) {
  const [lookupMessage, setLookupMessage] = useState('')
  const [lookingUp, setLookingUp] = useState(false)
  const requestId = useRef(0)

  async function lookup(code: string) {
    const barcode = code.trim()
    const id = ++requestId.current
    const existing = products.find(product => product.barcode === barcode && product.id !== editing)
    if (existing) {
      setLookingUp(false)
      setForm(current => current.barcode.trim() === barcode ? {
        ...current,
        name: current.name || existing.name,
        sku: current.sku || existing.sku,
        category: current.category || existing.category,
      } : current)
      setLookupMessage(`Produto encontrado no cadastro da loja ${existing.store}. Confira os dados e selecione a loja.`)
      return
    }
    setLookingUp(true)
    setLookupMessage('Consultando os catálogos de produtos...')
    try {
      const result = await lookupProduct(barcode)
      if (id !== requestId.current) return
      if (!result) {
        setLookupMessage('Produto não encontrado nos catálogos consultados. Preencha os dados manualmente.')
        return
      }
      setForm(current => current.barcode.trim() === barcode ? {
        ...current,
        name: current.name || result.name,
        sku: current.sku || barcode,
        category: current.category || result.category,
      } : current)
      setLookupMessage(`Encontrado: ${result.name}${result.brand ? ` · ${result.brand}` : ''}. Confira os dados e complete os campos restantes.`)
    } catch (lookupError) {
      if (id === requestId.current) setLookupMessage(lookupError instanceof Error ? lookupError.message : 'Não foi possível consultar o produto.')
    } finally {
      if (id === requestId.current) setLookingUp(false)
    }
  }

  return (<div className="overlay" onClick={onClose}>
      <form className="modal" onSubmit={onSave} onClick={e => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <div className="overline">CATÁLOGO DE PRODUTOS</div>
            <h2>
              {editing? 'Editar produto':'Novo produto'}
            </h2>
            <p>Preencha os dados para acompanhar seu estoque.</p>
          </div>
          <button type="button" className="close" onClick={onClose} aria-label="Fechar">×</button>
        </div>
        <div className="barcode-section">
          <label htmlFor="product-barcode">Código de barras <span className="optional">opcional</span></label>
          <div className="barcode-input-row">
            <input id="product-barcode" value={form.barcode} inputMode="numeric" autoComplete="off" placeholder="Leia com o leitor ou digite o código" onChange={e => { requestId.current++; setLookingUp(false); setLookupMessage(''); setForm({ ...form, barcode: e.target.value }) }} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); void lookup(form.barcode) } }} />
            <button type="button" className="scan-button" disabled={lookingUp} onClick={() => void lookup(form.barcode)}>{lookingUp ? 'Buscando...' : 'Buscar'}</button>
            <BarcodeScanner onDetected={barcode => { setForm(current => ({ ...current, barcode })); void lookup(barcode) }} />
          </div>
          <p className="barcode-help">Digite ou leia o código para consultar produtos, cosméticos e alimentos. Confira os dados encontrados.</p>
          {lookupMessage && <p className="barcode-help" role="status">{lookupMessage}</p>}
        </div>
        <div className="form-grid">
          {([{
            key: 'name',
            label: 'Nome do produto',
            placeholder: 'Ex.: Camiseta básica'
          },{
            key: 'sku',
            label: 'SKU',
            placeholder: 'Ex.: CAM-001'
          },{
            key: 'category',
            label: 'Categoria',
            placeholder: 'Ex.: Vestuário'
          },{
            key: 'store',
            label: 'Loja',
            placeholder: 'Ex.: Loja Centro'
          }] as const).map(f => <label key={f.key}>
            {f.label}<input required value={form[f.key]} placeholder={f.placeholder} onChange={e => setForm({
              ...form,
              [f.key]: e.target.value
            })} />
          </label>)}{([{
            key: 'quantity',
            label: 'Quantidade',
            step: '1'
          },{
            key: 'minimum',
            label: 'Estoque mínimo',
            step: '1'
          },{
            key: 'price',
            label: 'Preço de venda (R$)',
            step: '0.01'
          }] as const).map(f => <label key={f.key}>
            {f.label}<input type="number" required min="0" step={f.step} value={form[f.key]} onChange={e => setForm({
              ...form,
              [f.key]: Number(e.target.value)
            })} />
          </label>)}
        </div>
        {error&&<div className="error" role="alert">
          {error}
        </div>}<div className="modal-actions">
          <button type="button" className="secondary" onClick={onClose}>Cancelar</button>
          <button className="primary" disabled={saving}>{saving ? 'Salvando...' : 'Salvar produto'}</button>
        </div>
      </form>
    </div>
  )
}
