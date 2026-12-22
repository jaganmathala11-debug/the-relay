import React, { useEffect, useRef, useState } from 'react'
import { Trash2, X } from 'lucide-react'
import { validate } from './catalog'

export default function ProductDialog({ type, item, onSave, close }) {
  const modal = useRef(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [draft, setDraft] = useState(item ?? {
    name: '', category: '', price: '', stock: ''
  })
  const deleting = type === 'DELETE'
  const title = { ADD: 'Add product', UPDATE: 'Edit product', DELETE: 'Delete product' }[type]

  useEffect(() => {
    const node = modal.current
    node.showModal()
    node.querySelector('input, .cancel')?.focus()
    return () => node.close()
  }, [])

  function field(key) {
    return {
      value: draft[key],
      onChange: e => {
        setDraft({ ...draft, [key]: e.target.value })
        setError('')
      }
    }
  }

  async function submit(event) {
    event.preventDefault()
    if (busy) return
    let fields
    if (!deleting) {
      fields = {
        name: draft.name.trim(), category: draft.category.trim(),
        price: Number(draft.price), stock: draft.stock === '' ? NaN : Number(draft.stock)
      }
      const message = validate(fields)
      if (message) return setError(message)
    }
    setBusy(true)
    try {
      await onSave(fields)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return <dialog ref={modal} aria-labelledby="title"
    onCancel={e => busy ? e.preventDefault() : close()}>
    <form noValidate onSubmit={submit}>
      <div className="heading">
        <h2 id="title">{title}</h2>
        <button type="button" className="icon" aria-label="Close" disabled={busy}
          onClick={close}><X size={20} /></button>
      </div>
      {deleting ? <p>Remove <strong>{item.name}</strong> from your inventory?
        This action cannot be undone.</p> : <>
        <label>Product name<input required maxLength="60" {...field('name')} /></label>
        <label>Category<input required maxLength="35" {...field('category')} /></label>
        <div className="numbers">
          <label>Price (₹)<input required type="number" min="0.01"
            step="0.01" {...field('price')} /></label>
          <label>Stock<input required type="number" min="0"
            step="1" {...field('stock')} /></label>
        </div>
      </>}
      {error && <p role="alert">{error}</p>}
      <div className="controls">
        <button className="cancel" type="button" disabled={busy} onClick={close}>Cancel</button>
        <button className={deleting ? 'danger' : 'primary'} disabled={busy}>
          {deleting && <Trash2 size={16} />}
          {busy ? 'Working…' : type === 'UPDATE' ? 'Save changes' : title}
        </button>
      </div>
    </form>
  </dialog>
}
