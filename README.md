# pgrdf.styk.tv

Documentation site for **[pgRDF](https://github.com/styk-tv/pgRDF)**:
RDF, SPARQL, SHACL and OWL reasoning inside PostgreSQL.

Live site: **<https://pgrdf.styk.tv>**

## Stack

VitePress, with the Mermaid plugin. It's deployed to GitHub Pages by
GitHub Actions on every push to `main`.

## Local development

```bash
npm install        # install VitePress and plugins
npm run docs:dev   # http://localhost:5173, hot reload
```

## Local build

```bash
npm run docs:build      # outputs docs/.vitepress/dist
npm run docs:preview    # serve the built site on http://localhost:4173
```

## Tests

```bash
npx playwright install --with-deps                          # one-time
npm test                                                    # against the dev server
PLAYWRIGHT_BASE_URL=http://localhost:4173 npx playwright test   # against docs:preview (includes the sitemap-wide checks)
npm run test:live                                           # against https://pgrdf.styk.tv
```

## Layout

```
docs/
├── index.md                     # landing page
├── .vitepress/
│  ├── config.mts                # nav, sidebar, head meta, structured data
│  └── theme/                    # theme overrides (custom.css)
├── public/                      # static assets: CNAME, robots.txt, logos
└── v0.6/                        # documentation for the current release line
   ├── operations/install.md     # install
   ├── tour.md                   # ten-minute tour
   ├── storage/ query/ inference/ validation/   # the four pillars
   ├── graphs/ identity/         # graph management, digests and export
   ├── operations/               # errors and diagnostics, stats, caches, platforms
   ├── process/                  # verbs and end-to-end patterns
   ├── clients/                  # Python, Node.js, Go, Rust
   ├── reference/functions.md    # function reference
   └── internals/                # how pgRDF works inside, for contributors
```

The concise user guide also lives in the pgRDF repository under
[`guide/`](https://github.com/styk-tv/pgRDF/tree/main/guide). When
behaviour changes, update both.

## Domain

`docs/public/CNAME` pins the served domain to `pgrdf.styk.tv`.

## License

The site content is licensed under Apache-2.0. pgRDF itself is
MIT-licensed. Copyright 2026 Peter Styk.
