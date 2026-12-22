import { defineConfig } from 'vite'
import { productsApi } from './api.js'

function register(server) {
  server.middlewares.use('/api/products', productsApi)
}

export default defineConfig({
  plugins: [{
    name: 'products-api',
    configureServer: register,
    configurePreviewServer: register
  }],
  server: { watch: { ignored: ['**/data/**'] } }
})
