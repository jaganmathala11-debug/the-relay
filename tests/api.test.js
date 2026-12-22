import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, writeFileSync, copyFileSync, rmSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { createServer } from 'vite'

test('Product API with a temporary catalogue', async t => {
  const root = process.cwd()
  const dir = mkdtempSync(resolve('.api-test-'))
  let vite
  t.after(async () => {
    await vite?.close()
    process.chdir(root)
    rmSync(dir, { recursive: true, force: true })
  })

  // Run the real API on a disposable data file. Never edit the user's catalogue.
  mkdirSync(join(dir, 'src'))
  mkdirSync(join(dir, 'data'))
  for (const file of ['api.js', 'src/catalog.js', 'vite.config.js'])
    copyFileSync(file, join(dir, file))
  const seed = { id: '1', name: 'Notebook', category: 'Stationery', price: 149, stock: 32 }
  writeFileSync(join(dir, 'data/products.json'), JSON.stringify([seed]))
  process.chdir(dir)

  async function start() {
    vite = await createServer({
      server: { host: '127.0.0.1', watch: null, hmr: false },
      optimizeDeps: { noDiscovery: true },
      logLevel: 'error'
    })
    await vite.listen()
  }
  async function request(method, status, id = '', product) {
    const base = vite.resolvedUrls.local[0] + 'api/products'
    const response = await fetch(id ? base + '/' + id : base, {
      method, headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(product)
    })
    const body = await response.json()
    assert.equal(response.status, status, JSON.stringify(body))
    return body
  }

  await start()
  assert.deepEqual(await request('GET', 200), [seed])
  const input = { name: 'USB Cable', category: 'Electronics', price: 299.5, stock: 8 }
  for (const bad of [{ name: ' ' }, { category: '' }, { price: 0 }, { price: 1.234 },
    { stock: -1 }, { stock: 1.5 }]) {
    const result = await request('POST', 400, '', { ...input, ...bad })
    assert.ok(result.error)
  }
  assert.deepEqual(await request('GET', 200), [seed])

  const created = await request('POST', 201, '', input)
  const { id } = created
  assert.ok(id && id !== seed.id)
  assert.deepEqual(created, { id, ...input })
  assert.deepEqual(await request('GET', 200), [created, seed])

  const update = { ...input, price: 249, stock: 0 }
  const saved = await request('PUT', 200, id, update)
  assert.deepEqual(saved, { id, ...update })
  await request('PUT', 400, id, { ...update, stock: -1 })

  await vite.close()
  await start()
  assert.deepEqual(await request('GET', 200), [saved, seed])
  assert.deepEqual(await request('DELETE', 200, id), saved)
  await request('DELETE', 404, id)
  await request('PUT', 404, id, input)
  assert.deepEqual(await request('GET', 200), [seed])
})
