import express from 'express'
import { createWAF } from '@coraza/core'
import { recommended } from '@coraza/coreruleset'
import { coraza } from '@coraza/express'

const port = Number(process.env.PORT ?? 3001)
const mode = (process.env.MODE ?? 'block') as 'detect' | 'block'

const app = express()
app.use(express.json({ limit: '1mb' }))

const waf = await createWAF({ rules: recommended(), mode })
app.use(coraza({ waf }))

app.get('/', (_req, res) => {
  res.type('html').send(`<!doctype html>
<html>
<head><meta charset="utf-8"><title>@coraza/express demo</title>
<style>
  body{font:15px/1.5 system-ui,sans-serif;max-width:720px;margin:3rem auto;padding:0 1rem;color:#222}
  code,pre{background:#f4f4f4;padding:2px 6px;border-radius:4px}
  pre{padding:1rem;overflow:auto}
  a{color:#0366d6}
  .block{background:#ffe6e6;border-left:4px solid #d73a49;padding:8px 12px;margin:1rem 0}
</style></head>
<body>
<h1>@coraza/express — live demo</h1>
<p>This Express server runs OWASP Coraza WAF (compiled to WebAssembly) with the full OWASP CoreRuleSet, in <b>${mode}</b> mode.</p>
<p>Try these:</p>
<ul>
  <li><a href="/search?q=hello">/search?q=hello</a> &nbsp;— benign request, passes through</li>
  <li><a href="/search?q=%27%20OR%201%3D1--">/search?q=' OR 1=1--</a> &nbsp;— SQL injection, blocked</li>
  <li><a href="/search?q=%3Cscript%3Ealert(1)%3C%2Fscript%3E">/search?q=&lt;script&gt;alert(1)&lt;/script&gt;</a> &nbsp;— XSS, blocked</li>
  <li><code>POST /echo</code> with JSON body &nbsp;— echoes back, scanned for payloads</li>
</ul>
<div class="block"><b>How it works.</b> The middleware runs every request through CRS rules compiled into a WASM transaction. If any rule matches with a <code>deny</code> action, Express returns a 403 before your handler runs.</div>
<p>Source: <a href="https://github.com/jptosso/coraza-node-example-express">jptosso/coraza-node-example-express</a> &nbsp;·&nbsp;
   Library: <a href="https://github.com/jptosso/coraza-node">jptosso/coraza-node</a> &nbsp;·&nbsp;
   Docs: <a href="https://jptosso.github.io/coraza-node">jptosso.github.io/coraza-node</a></p>
</body></html>`)
})

app.get('/healthz', (_req, res) => res.type('text/plain').send('ok'))

app.get('/search', (req, res) => {
  const q = String(req.query.q ?? '')
  res.json({ q, len: q.length })
})

app.post('/echo', (req, res) => res.json({ body: req.body ?? {} }))

app.listen(port, () => {
  console.log(`@coraza/express demo listening on :${port} (mode=${mode})`)
})

export default app
