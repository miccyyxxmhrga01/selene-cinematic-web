// Bundle the same entry point for opening directly from the file system.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { build } from 'vite'

const { output } = await build({
  build: {
    write: false,
    assetsInlineLimit: Number.MAX_SAFE_INTEGER,
    modulePreload: false,
    chunkSizeWarningLimit: 3000,
  },
})

const scripts = output.filter(asset => asset.type === 'chunk')
if (scripts.length !== 1) throw new Error('Expected one application bundle')
const css = output.find(asset => asset.fileName.endsWith('.css')).source
const source = await readFile('index.html', 'utf8')
const credits = await readFile('public/credits.txt', 'utf8')
const icon = await readFile('src/assets/mark.svg', 'base64')
const html = source
  .replace('./src/assets/mark.svg', 'data:image/svg+xml;base64,' + icon)
  .replace(/<link rel="stylesheet".*?>/, () => `<style>${css}</style>`)
  .replace(/<script type="module".*?<\/script>/, () =>
    `<script type="module">${scripts[0].code.replaceAll('</script', '<\\/script')}</script>`)
  .replace('</body>', () => `<!--\n${credits}\n-->\n</body>`)

await mkdir('standalone', { recursive: true })
await writeFile('standalone/Selene.html', html)
console.log('Wrote standalone/Selene.html')
