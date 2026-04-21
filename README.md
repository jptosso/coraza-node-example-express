# coraza-node-example-express

Live demo for [`@coraza/express`](https://www.npmjs.com/package/@coraza/express) — OWASP Coraza WAF (compiled to WebAssembly) with the full OWASP CoreRuleSet, wired into an Express app in five lines.

Live at **[coraza-node-express-app.vercel.app](https://coraza-node-express-app.vercel.app/)**.

## Run locally

```sh
npm install
npm run dev
# or: MODE=detect npm run dev   (log only, don't block)
```

Then:

```sh
curl -i 'http://localhost:3001/search?q=hello'                      # 200 OK
curl -i 'http://localhost:3001/search?q=%27%20OR%201%3D1--'         # 403 blocked by CRS
```

## What this demos

- `createWAF({ rules: recommended(), mode: 'block' })` boots the WAF with CRS embedded in WASM.
- `coraza({ waf })` is the Express middleware — scans each request, returns 403 on rule match.
- The library itself lives at [jptosso/coraza-node](https://github.com/jptosso/coraza-node). Full docs at [jptosso.github.io/coraza-node](https://jptosso.github.io/coraza-node).

## Deploy to Vercel

This repo is a normal Node.js project. Import it in Vercel (Framework Preset: Other, Root Directory: `.`) — no special config needed. The app exports the Express instance as the default export so Vercel's Node runtime serves it directly.
