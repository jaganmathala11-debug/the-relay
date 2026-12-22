import React, { useEffect, useReducer, useState } from 'react'
import { Boxes, ChevronDown, IndianRupee, Layers, Package,
  Plus, Search, SearchX, X } from 'lucide-react'
import { catalogReducer, filterProducts } from './catalog'
import ProductDialog from './ProductDialog'
import ProductTable, { rupees } from './ProductTable'
import { loadDemo, saveDemo } from './demo'

const demo = import.meta.env.MODE === 'pages'
const endpoint = '/api/products'

async function request(path, options) {
  const response = await fetch(path, options)
  const data = await response.json()
  if (!response.ok) throw new Error(data.error || 'Request failed.')
  return data
}

export default function App() {
  const [products, dispatch] = useReducer(catalogReducer, [])
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All stock')
  const [dialog, setDialog] = useState(null)
  const [phase, setPhase] = useState('loading')
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    setPhase('loading')
    const loading = demo ? loadDemo(signal) : request(endpoint, { signal })
    loading.then(items => {
      if (signal.aborted) return
      dispatch({ type: 'LOAD', products: items })
      setPhase('ready')
    }).catch(() => {
      if (!signal.aborted) setPhase('error')
    })
    return () => controller.abort()
  }, [retry])

  function clearFilters() {
    setQuery('')
    setFilter('All stock')
  }

  async function save(fields) {
    const { type, item } = dialog
    const method = { ADD: 'POST', UPDATE: 'PUT', DELETE: 'DELETE' }[type]
    const url = item ? endpoint + '/' + item.id : endpoint
    const product = demo ? saveDemo(products, type, item, fields) : await request(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(fields)
    })
    dispatch({ type, product, id: product.id })
    if (type === 'ADD') clearFilters()
    setDialog(null)
  }

  const visible = filterProducts(products, query, filter)
  const units = products.reduce((n, item) => n + item.stock, 0)
  const value = products.reduce((n, item) => n + item.price * item.stock, 0)

  return <>
    <header><div className="container">
      <span className="logo"><Boxes size={24} /></span>Stockroom
      {demo ? <span className="demo">Demo · Saved in this browser</span>
        : <span className="subhead">Inventory management</span>}
    </div></header>
    <main className="container">
      <div className="heading">
        <h1>Products</h1>
        <button className="primary" disabled={phase !== 'ready'}
          onClick={() => setDialog({ type: 'ADD' })}>
          <Plus size={18} /> Add product
        </button>
      </div>
      {phase === 'loading' && <p role="status">Loading products…</p>}
      {phase === 'error' && <section className="empty panel" role="alert">
        <h2>Could not load products</h2>
        <p>{demo ? 'Check your connection and try again.'
          : 'Check that the product API is running and try again.'}</p>
        <button onClick={() => setRetry(n => n + 1)}>Retry</button>
      </section>}
      {phase === 'ready' && <>
        <section className="stats panel" aria-label="Inventory summary">
          <Stat Icon={Package} label="Products" number={products.length} />
          <Stat Icon={Layers} label="Units in stock" number={units} />
          <Stat Icon={IndianRupee} label="Stock value" number={rupees(value)} />
        </section>
        <section className="panel catalog" aria-label="Product list">
          <div className="tools">
            <div className="search"><Search size={18} />
              <input type="search" placeholder="Search by name or category"
                aria-label="Search by name or category" value={query}
                onChange={e => setQuery(e.target.value)} />
              {query && <button aria-label="Clear search" onClick={() => setQuery('')}>
                <X size={15} /></button>}
            </div>
            <div className="filter">
              <select aria-label="Filter by stock" value={filter}
                onChange={e => setFilter(e.target.value)}>
                {['All stock', 'In stock', 'Low stock', 'Out of stock'].map(status =>
                  <option key={status}>{status}</option>)}
              </select>
              <ChevronDown size={16} />
            </div>
          </div>
          {visible.length ? <ProductTable products={visible} open={setDialog} /> :
            <div className="empty">
              <SearchX size={28} />
              {products.length ? <>
                <h2>No matching products</h2>
                <button onClick={clearFilters}>Clear filters</button>
              </> : <h2>Add your first product to get started.</h2>}
            </div>}
        </section>
      </>}
    </main>
    {dialog && <ProductDialog {...dialog} onSave={save} close={() => setDialog(null)} />}
  </>
}

function Stat({ Icon, label, number }) {
  return <div className="stat"><span className="symbol"><Icon size={21} /></span>
    <div>{label}<strong>{number}</strong></div>
  </div>
}
