// Build the development client against the Silly Teyvat revision pinned in the README.
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'
import { tableClientOptions } from '../table-client.mjs'

const here = fileURLToPath(new URL('../', import.meta.url))
const [source, outputFile = 'dist/client.js'] = process.argv.slice(2)
if (!source) throw Error('Usage: npm run build:client -- <silly-teyvat-dist> [output.js]')
const { tableAliases, tableMedia } = await tableClientOptions(path.resolve(source))
const output = await build({
  alias: tableAliases,
  plugins: [tableMedia],
  define: {
    __TEYVAT_TABLE_DICE__: '{}',
    __TEYVAT_LOCATION_MUSIC__: '{}',
    __TEYVAT_CAMPAIGN_PACK_ID__: 'null',
    __TEYVAT_BACKDROP_HASHES__: '{}',
    __TEYVAT_PLOT_CGS__: '{}',
    __TEYVAT_FIGURE_STILLS__: '{}'
  },
  entryPoints: [path.join(here, 'plugin/client.js')],
  bundle: true,
  format: 'iife',
  write: false
})
await mkdir(path.dirname(outputFile), { recursive: true })
await writeFile(outputFile, output.outputFiles[0].text)
