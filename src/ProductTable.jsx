import React from 'react'
import { Cable, LampDesk, Laptop, Mouse, Notebook, Package,
  PenLine, Pencil, Trash2 } from 'lucide-react'
import { stockStatus } from './catalog'

export function rupees(amount) {
  return amount.toLocaleString('en-IN', {
    style: 'currency', currency: 'INR',
    minimumFractionDigits: 0, maximumFractionDigits: 2
  })
}

function ProductIcon({ name }) {
  const symbols = [
    [/mouse/i, Mouse], [/notebook/i, Notebook], [/hub|cable/i, Cable],
    [/lamp/i, LampDesk], [/pen/i, PenLine], [/laptop/i, Laptop]
  ]
  const [ , Icon] = symbols.find(([pattern]) => pattern.test(name)) || [null, Package]
  return <span className="thumbnail"><Icon size={21} strokeWidth={1.8} /></span>
}

export default function ProductTable({ products, open }) {
  return <table>
    <thead><tr>
      <th>Product</th><th>Category</th><th>Price</th>
      <th>Stock</th><th>Status</th><th>Actions</th>
    </tr></thead>
    <tbody>{products.map(item => {
      const { id, name, category, price, stock } = item
      const status = stockStatus(stock)
      return <tr key={id}>
        <td><div className="item"><ProductIcon name={name} />
          <div>{name}<small>{category}</small></div>
        </div></td>
        <td>{category}</td><td>{rupees(price)}</td>
        <td>{stock}<span className="units">{stock === 1 ? ' unit' : ' units'}</span></td>
        <td><span className="badge" data-status={status}>{status}</span></td>
        <td><div className="actions">
          <button className="icon" aria-label={'Edit ' + name} title="Edit"
            onClick={() => open({ type: 'UPDATE', item })}><Pencil size={17} /></button>
          <button className="icon remove" aria-label={'Delete ' + name} title="Delete"
            onClick={() => open({ type: 'DELETE', item })}><Trash2 size={17} /></button>
        </div></td>
      </tr>
    })}</tbody>
  </table>
}
