// Create an offline, synthetic-only copy. No server or credentials required.
import { build } from 'vite'
import { writeFile } from 'node:fs/promises'

const result = await build({
  mode: 'walkthrough',
  build: {
    write: false,
    assetsInlineLimit: 100000,
    cssCodeSplit: false,
    rolldownOptions: { output: { codeSplitting: false } },
  },
})
const files = (Array.isArray(result) ? result[0] : result).output
const chunks = files.filter(file => file.type === 'chunk')
const css = files.find(file => file.fileName.endsWith('.css'))
if (chunks.length !== 1 || !css) throw new Error('Expected one JS bundle and one stylesheet')
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; script-src 'unsafe-inline'">
<title>Referral Network · Offline demo</title>
<style>${css.source}</style></head><body><div id="root"></div>
<script type="module">${chunks[0].code.replaceAll('</script', '<\\/script')}</script></body></html>`
await writeFile(process.argv[2] || 'walkthrough.html', html)
