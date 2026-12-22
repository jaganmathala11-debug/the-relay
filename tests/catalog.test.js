import { test } from 'node:test'
import assert from 'node:assert/strict'
import { catalogReducer, filterProducts, stockStatus } from '../src/catalog.js'

const mouse = Object.freeze({
  id: '1', name: 'Wireless Mouse', category: 'Electronics', price: 799, stock: 18
})
const pen = Object.freeze({
  id: '2', name: 'Gel Pen Set', category: 'Stationery', price: 199, stock: 0
})
const start = Object.freeze([mouse, pen])

test('A product update changes only the matching ID and keeps earlier state intact', () => {
  const loaded = catalogReducer([], { type: 'LOAD', products: start })
  const product = { ...mouse, id: '3' }
  const added = catalogReducer(loaded, { type: 'ADD', product })
  const replacement = { ...product, stock: 5 }
  const changed = catalogReducer(added, { type: 'UPDATE', product: replacement })
  assert.deepEqual(changed, [replacement, mouse, pen])
  assert.deepEqual(added, [product, mouse, pen])
  assert.deepEqual(catalogReducer(changed, { type: 'DELETE', id: '3' }), start)
})

test('Search ignores case and extra spaces and works with the stock filter', () => {
  assert.deepEqual(filterProducts(start, '  mOuSe ', 'All stock'), [mouse])
  assert.deepEqual(filterProducts(start, 'statio', 'Out of stock'), [pen])
  assert.deepEqual(filterProducts(start, 'stationery', 'In stock'), [])
  assert.deepEqual(filterProducts(start, '', 'All stock'), start)
})

test('Stock status follows the boundaries of the low stock interval', () => {
  assert.deepEqual([0, 1, 5, 6].map(stockStatus),
    ['Out of stock', 'Low stock', 'Low stock', 'In stock'])
})
