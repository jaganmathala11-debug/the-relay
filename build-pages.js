import { build } from 'vite'
import { copyFile, readFile, writeFile } from 'node:fs/promises'

await build({ mode: 'pages', base: './', build: { outDir: 'docs' } })
await copyFile('data/products.json', 'docs/products.json')

// Preserve redistribution notices for the libraries and fonts bundled in docs.
const packages = ['react', 'react-dom', 'scheduler', 'lucide-react', '@fontsource-variable/dm-sans']
const notices = await Promise.all(packages.map(async name => {
  const license = await readFile('node_modules/' + name + '/LICENSE', 'utf8')
  return name + '\n\n' + license
}))
await writeFile('docs/third-party-licenses.txt', notices.join('\n\n'))
