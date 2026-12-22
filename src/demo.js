import { catalogReducer, validate } from './catalog.js'

// Scope saved products to this project when several sites share an origin.
const key = 'stockroom:v1:' + new URL('.', document.baseURI).pathname

export async function loadDemo(signal) {
  try {
    const saved = JSON.parse(localStorage.getItem(key))
    if (Array.isArray(saved) && saved.every(p => p?.id && !validate(p))) return saved
  } catch {
    // If storage is blocked or damaged, the static sample can still be viewed.
  }
  const response = await fetch('./products.json', { signal })
  if (!response.ok) throw new Error('Could not load the sample catalogue.')
  return response.json()
}

export function saveDemo(products, type, item, fields) {
  const id = item?.id ?? crypto.randomUUID()
  const product = type === 'DELETE' ? item : { id, ...fields }
  const next = catalogReducer(products, { type, product, id })
  try {
    localStorage.setItem(key, JSON.stringify(next))
  } catch {
    throw new Error('Could not save changes. Allow browser storage and try again.')
  }
  return product
}
