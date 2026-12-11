import { useEffect,useMemo,useRef,useState,type FormEvent } from 'react'
import './style.css'
import { blank, money, type Page, type Product } from './inventory'
import { getSession, signIn, signOut } from './APIs/auth'
import { useProducts } from './hooks/useProducts'
import { LoginPage } from './components/LoginPage'
import { ProductModal } from './components/ProductModal'
import { Logo } from './components/Logo'
import { DeveloperCredit } from './components/DeveloperCredit'

function App() {
  const [session,setSession]=useState<string|null>(null),
    [checking,setChecking]=useState(true),
    [error,setError]=useState('')
  const [page,setPage]=useState<Page>('Visão geral'),
    [search,setSearch]=useState(''),
    [modal,setModal]=useState(false),
    [editing,setEditing]=useState<string|null>(null),
    [form,setForm]=useState(blank)
  const { products, saveProduct, notice, online, loading } = useProducts(session)
  const [saving, setSaving] = useState(false)
  const savingRef = useRef(false)
  useEffect(() => {
    let active = true
    getSession()
      .then(data => { if (active) setSession(data?.email ?? null) })
      .catch(() => { if (active) setError('Não foi possível conectar à API.') })
      .finally(() => { if (active) setChecking(false) })
    return () => { active = false }
  }, [])
  const visible=useMemo(() => products.filter(p => (page!=='Estoque baixo'||p.quantity<=p.minimum)&&`${p.name} ${p.sku} ${p.barcode ?? ''} ${p.category} ${p.store}`.toLowerCase().includes(search.trim().toLowerCase())),[products,page,search])
  async function login(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    const data=new FormData(e.currentTarget)
    try {
      const body = await signIn(String(data.get('email')).trim(), String(data.get('password')))
      setSession(body.email)
    } catch(err) {
      setError(err instanceof Error? err.message:'Erro ao entrar.')
    }
  }
  async function logout() {
    setError('')
    try {
      await signOut()
      setSession(null)
    } catch {
      setError('Não foi possível sair. Verifique a conexão e tente novamente.')
    }
  }
  function openProduct(p?: Product) {
    setEditing(p?.id??null)
    setForm(p? {
      name: p.name,
      sku: p.sku,
      barcode: p.barcode ?? '',
      category: p.category,
      store: p.store,
      quantity: p.quantity,
      minimum: p.minimum,
      price: p.price
    }:blank)
    setError('')
    setModal(true)
  }
  async function save(e: FormEvent) {
    e.preventDefault()
    if (savingRef.current) return
    const barcode = form.barcode.trim()
    if (barcode && products.some(p => p.id !== editing && p.barcode === barcode && p.store.toLowerCase() === form.store.trim().toLowerCase())) {
      setError('Este código de barras já está cadastrado nesta loja.')
      return
    }
    if(products.some(p => p.sku.toLowerCase()===form.sku.trim().toLowerCase() && p.store.toLowerCase()===form.store.trim().toLowerCase() && p.id!==editing)) {
      setError('Já existe um produto com este SKU nesta loja.')
      return
    }
    const product={
      ...form,
      name: form.name.trim(),
      sku: form.sku.trim(),
      barcode,
      category: form.category.trim(),
      store: form.store.trim(),
      id: editing??crypto.randomUUID()
    }
    if(!product.name||!product.sku||!product.store||!product.category) {
      setError('Preencha todos os campos.')
      return
    }
    try {
      savingRef.current = true
      setSaving(true)
      await saveProduct(product)
      setModal(false)
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Não foi possível salvar o produto.')
    } finally {
      savingRef.current = false
      setSaving(false)
    }
  }
  if(checking) return <div className="loading">Carregando...</div>
  if (!session) return <LoginPage error={error} onLogin={login} />
  return <div className="shell">
    <aside className="sidebar">
      <Logo />
      <div className="workspace">
        <div className="workspace-icon">L</div>
        <div>
          <strong>Minhas lojas</strong>
          <small>Espaço de trabalho</small>
        </div>
        <span>⌄</span>
      </div>
      <div className="nav-label">MENU PRINCIPAL</div>
      <nav>
        {([{
          name: 'Visão geral',
          icon: '▦'
        },{
          name: 'Produtos',
          icon: '▤'
                }] as {
          name: Page
          icon: string
        }[]).map(item => <button key={item.name} className={page===item.name? 'active':''} onClick={() => {
          setPage(item.name)
          setSearch('')
        }}>
          <span>
            {item.icon}
          </span>
          {item.name}
        </button>)}
      </nav>
      <div className="side-bottom">
        <div className="side-card">
          <div>✳</div>
          <strong>Mais clareza no dia a dia.</strong>
          <p>Acompanhe seu estoque e mantenha suas lojas em movimento.</p>
        </div>
        <div className="account">
          <div className="avatar">
            {session[0].toUpperCase()}
          </div>
          <div>
            <strong>Administrador</strong>
            <small>
              {session}
            </small>
          </div>
          <button onClick={logout} title="Sair" aria-label="Sair">↪</button>
        </div>
      </div>
    </aside>
    <main className="main">
      <header className="topbar">
        <div>Estoque <span>/</span> <strong>
          {page}
        </strong>
        </div>
        <div className="top-right">
          <div className="avatar small">
            {session[0].toUpperCase()}
          </div>
        </div>
      </header>
      <div className="content">
        <div className="heading">
          <div>
            <div className="overline">SEU ESTOQUE, SOB CONTROLE</div>
            <h1>
              {page==='Visão geral'? 'Visão geral':page}
            </h1>
            <p>
              {page==='Visão geral'? 'Acompanhe o que acontece nas suas lojas.':page==='Produtos'? 'Gerencie os produtos cadastrados nas suas lojas.':'Produtos que precisam da sua atenção.'}
            </p>
          </div>
          <button className="primary" disabled={loading} onClick={() => openProduct()}>
            <span>＋</span> Novo produto</button>
        </div>
        {error && !modal && <div className="error" role="alert">{error}</div>}
        {!loading && !online && notice && <div className="error" role="alert">{notice}</div>}
        {page==='Visão geral'&&<>
          <div className="stats">
            <div className="stat">
              <div className="stat-top">
                <span>PRODUTOS CADASTRADOS</span>
                <i className="stat-icon">▤</i>
              </div>
              <strong>
                {products.length}
              </strong>
              <small>Itens diferentes no catálogo</small>
            </div>
            <div className="stat">
              <div className="stat-top">
                <span>UNIDADES EM ESTOQUE</span>
                <i className="stat-icon blue">▦</i>
              </div>
              <strong>
                {products.reduce((n,p) => n+p.quantity,0).toLocaleString('pt-BR')}
              </strong>
              <small>Somando todas as lojas</small>
            </div>
            <div className="stat">
              <div className="stat-top">
                <span>VALOR EM ESTOQUE</span>
                <i className="stat-icon purple">◷</i>
              </div>
              <strong>
                {money(products.reduce((n,p) => n+p.quantity*p.price,0))}
              </strong>
              <small>Calculado pelo preço cadastrado</small>
            </div>
          </div>
          <div className="overview-row">
            <div className="banner">
              <div>
                <div className="overline">TUDO EM UM SÓ LUGAR</div>
                <h2>Seu estoque mais<br />organizado começa aqui.</h2>
                <p>Cadastre seus produtos e tenha uma visão clara do que está disponível em cada loja.</p>
                <button onClick={() => {
                  setPage('Produtos')
                  setSearch('')
                }}>Explorar produtos <span>→</span>
                </button>
              </div>
              <div className="banner-art">
                <div className="cube">▦</div>
                <span>✳</span>
                <small>✦</small>
              </div>
            </div>
          </div>
        </>}
        <section className="table-card">
          <div className="table-heading">
            <div>
              <h2>
                {page==='Visão geral'? 'Produtos em destaque':page}
              </h2>
              <p>
                {page==='Visão geral'? 'Uma visão rápida do seu catálogo':'Encontre e atualize seus produtos'}
              </p>
            </div>
            <div className="table-actions">
              <input className="search" aria-label="Buscar produtos" placeholder="⌕  Nome, SKU ou código de barras" value={search} onChange={e => setSearch(e.target.value)} />
              {page==='Visão geral'&&<button className="text-link" onClick={() => setPage('Produtos')}>Ver todos →</button>}
            </div>
          </div>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>PRODUTO</th>
                  <th>SKU</th>
                  <th>LOJA</th>
                  <th>ESTOQUE</th>
                  <th>PREÇO</th>
                  <th>
                  </th>
                </tr>
              </thead>
              <tbody>
                {(page==='Visão geral'? visible.slice(0,5):visible).map(p => <tr key={p.id}>
                  <td>
                    <div className="product-cell">
                      <div className="product-icon">▧</div>
                      <div>
                        <strong>
                          {p.name}
                        </strong>
                        <small>
                          {p.category}
                        </small>
                        {p.barcode && <small>Código: {p.barcode}</small>}
                      </div>
                    </div>
                  </td>
                  <td>
                    {p.sku}
                  </td>
                  <td>
                    {p.store}
                  </td>
                  <td>
                    <strong>
                      {p.quantity}
                    </strong> un.</td>
                  <td>
                    {money(p.price)}
                  </td>
                  <td>
                    <button className="edit" onClick={() => openProduct(p)}>Editar</button>
                  </td>
                </tr>)}
              </tbody>
            </table>
            {visible.length===0&&<p className="empty">Nenhum produto encontrado.</p>}
          </div>
          <div className="table-foot">
            {visible.length} produto(s) encontrado(s)</div>
        </section>
        <footer>Estoque.simples <span>✦</span> <DeveloperCredit /></footer>
      </div>
    </main>
    {modal && (
      <ProductModal editing={editing} form={form} setForm={setForm} error={error} products={products} saving={saving}
        onClose={() => { if (!saving) setModal(false) }} onSave={save} />
    )}
  </div>
}
export default App
