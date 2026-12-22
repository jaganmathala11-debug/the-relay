import { readFileSync, writeFileSync, renameSync } from 'node:fs'
import { resolve } from 'node:path'
import { randomUUID } from 'node:crypto'
import { validate } from './src/catalog.js'

const file = resolve('data/products.json')

async function readProduct(req) {
  let body = ''
  req.setEncoding('utf8')
  for await (const part of req) {
    body += part
    if (body.length > 8192) throw new Error('Request too large')
  }
  return JSON.parse(body)
}

export async function productsApi(req, res) {
  const send = (status, body) => {
    res.writeHead(status, {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store'
    })
    res.end(JSON.stringify(body))
  }
  const { method } = req
  const path = req.url.split('?')[0]
  const id = path.slice(1)
  if (id.includes('/')) return send(404, { error: 'Unknown path.' })
  const methods = id ? ['PUT', 'DELETE'] : ['GET', 'POST']
  if (!methods.includes(method))
    return send(405, { error: 'Method not allowed.' })

  let fields
  if (method === 'POST' || method === 'PUT') {
    let product
    try {
      product = await readProduct(req)
    } catch {
      return send(400, { error: 'Expected a small JSON object.' })
    }
    const error = validate(product)
    if (error) return send(400, { error })
    const { name, category, price, stock } = product
    fields = { name: name.trim(), category: category.trim(), price, stock }
  }

  // A short synchronous transaction prevents interleaved writes in one process.
  try {
    const products = JSON.parse(readFileSync(file, 'utf8'))
    if (method === 'GET') return send(200, products)
    const index = products.findIndex(p => p.id === id)
    if (id && index === -1) return send(404, { error: 'Product not found.' })

    let result
    if (method === 'DELETE') {
      result = products.splice(index, 1)[0]
    } else {
      result = { id: id || randomUUID(), ...fields }
      if (method === 'POST') products.unshift(result)
      else products[index] = result
    }
    writeFileSync(file + '.tmp', JSON.stringify(products, null, 2) + '\n')
    renameSync(file + '.tmp', file)
    send(method === 'POST' ? 201 : 200, result)
  } catch {
    send(500, { error: 'Could not access the product file. Please try again.' })
  }
}
