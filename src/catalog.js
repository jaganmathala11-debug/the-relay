export function catalogReducer(products, action) {
  switch (action.type) {
    case 'LOAD': return action.products
    case 'ADD': return [action.product, ...products]
    case 'UPDATE':
      return products.map(p =>
        p.id === action.product.id ? action.product : p)
    case 'DELETE':
      return products.filter(p => p.id !== action.id)
    default: throw new Error('Unknown action')
  }
}

export function stockStatus(stock) {
  if (stock === 0) return 'Out of stock'
  if (stock <= 5) return 'Low stock'
  return 'In stock'
}

export function filterProducts(products, query, filter) {
  const term = query.trim().toLowerCase()
  return products.filter(p => {
    const match = [p.name, p.category].some(value =>
      value.toLowerCase().includes(term))
    return match && (filter === 'All stock' ||
      stockStatus(p.stock) === filter)
  })
}

// Validate on both sides, independently of the browser's input controls.
export function validate(product) {
  const { name, category, price, stock } = product ?? {}
  if (typeof name !== 'string' || !name.trim() || name.trim().length > 60)
    return 'Enter a product name of 1 to 60 characters.'
  if (typeof category !== 'string' || !category.trim() || category.trim().length > 35)
    return 'Enter a category of 1 to 35 characters.'
  if (!Number.isFinite(price) || price <= 0 || price > 9999999 ||
      Number(price.toFixed(2)) !== price)
    return 'Enter a price above zero up to ₹99,99,999 with up to two decimals.'
  if (!Number.isInteger(stock) || stock < 0 || stock > 999999)
    return 'Enter a whole stock quantity from 0 to 999999.'
}
