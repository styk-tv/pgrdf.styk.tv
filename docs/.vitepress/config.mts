import { defineConfig } from 'vitepress'
import { withMermaid } from 'vitepress-plugin-mermaid'

const SITE_URL  = 'https://pgrdf.styk.tv'
const SITE_NAME = 'pgRDF'
const SITE_DESC = 'PostgreSQL 18 extension for RDF, SPARQL, SHACL and OWL 2 RL reasoning — written in Rust. Load RDF, query and update it with SPARQL, reason over it, validate it, lock and fingerprint graphs. All inside Postgres.'

export default withMermaid(defineConfig({
  // ontosys ships WebAssembly and runs in a Worker. es2022 for the package's
  // top-level await, format es so the Worker can import it, and no inlining so
  // the .wasm stays a file on this origin rather than a data: URL.
  vite: {
    worker: { format: 'es' },
    build: { target: 'es2022', assetsInlineLimit: 0 },
    optimizeDeps: { exclude: ['ontosys'] },
  },

  title: SITE_NAME,
  titleTemplate: ':title — pgRDF',
  description: SITE_DESC,
  lang: 'en-GB',

  head: [
    // Favicon & app icon
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/logo.svg' }],
    ['link', { rel: 'mask-icon', href: '/logo.svg', color: '#b85c00' }],
    ['link', { rel: 'apple-touch-icon', href: '/logo.svg' }],

    // Material Symbols (Outlined) — subsetted to only the icons we
    // reference, so the woff2 stays a few KB. Add a glyph here, use
    // it sparingly in pages.
    ['link', { rel: 'preconnect', href: 'https://fonts.googleapis.com' }],
    ['link', { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' }],
    ['link', { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,300,0..1,-25..0&icon_names=account_tree,auto_stories,bolt,build,check_circle,code,content_copy,delete_forever,description,fact_check,graphic_eq,groups,hub,info,layers_clear,mic,pause,play_arrow,play_circle,psychology,query_stats,rocket_launch,schedule,school,search,settings,skip_next,skip_previous,storage,swap_horiz,verified&display=swap' }],

    // Theme (canonical is per page — see transformPageData)
    ['meta', { name: 'theme-color', content: '#b85c00' }],
    ['meta', { name: 'author', content: 'Peter Styk' }],

    // Open Graph
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: SITE_NAME }],
    ['meta', { property: 'og:title', content: 'pgRDF — Semantic web inside PostgreSQL' }],
    ['meta', { property: 'og:description', content: SITE_DESC }],
    ['meta', { property: 'og:url', content: SITE_URL }],
    ['meta', { property: 'og:image', content: SITE_URL + '/og-image.svg' }],
    ['meta', { property: 'og:image:width', content: '1200' }],
    ['meta', { property: 'og:image:height', content: '630' }],
    ['meta', { property: 'og:image:alt', content: 'pgRDF — Semantic web inside PostgreSQL' }],
    ['meta', { property: 'og:locale', content: 'en_GB' }],

    // Twitter
    ['meta', { name: 'twitter:card',        content: 'summary_large_image' }],
    ['meta', { name: 'twitter:title',       content: 'pgRDF — Semantic web inside PostgreSQL' }],
    ['meta', { name: 'twitter:description', content: SITE_DESC }],
    ['meta', { name: 'twitter:image',       content: SITE_URL + '/og-image.svg' }],
    ['meta', { name: 'twitter:image:alt',   content: 'pgRDF — Semantic web inside PostgreSQL' }],

    // SEO hints
    ['meta', { name: 'keywords', content: 'PostgreSQL, RDF, SPARQL, SHACL, OWL, OWL 2 RL, reasoning, knowledge graph, semantic web, Rust, pgrx, Turtle, ontology, dictionary encoding, hexastore, named graphs, triplestore, graph database' }],
    ['meta', { name: 'robots',   content: 'index, follow, max-image-preview:large' }],

    // Structured data — SoftwareApplication + WebSite
    ['script', { type: 'application/ld+json' }, JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'SoftwareApplication',
          'name': 'pgRDF',
          'applicationCategory': 'DeveloperApplication',
          'operatingSystem': 'Linux (x86-64, arm64)',
          'description': SITE_DESC,
          'url': SITE_URL,
          'downloadUrl': 'https://github.com/styk-tv/pgRDF/releases',
          'codeRepository': 'https://github.com/styk-tv/pgRDF',
          'license': 'https://opensource.org/license/mit',
          'programmingLanguage': 'Rust',
          'softwareVersion': '0.6.44',
          'softwareRequirements': 'PostgreSQL 18',
          'author': { '@type': 'Person', 'name': 'Peter Styk', 'email': 'peter@styk.tv' },
          'sameAs': [
            'https://github.com/styk-tv/pgRDF',
          ],
        },
        {
          '@type': 'WebSite',
          'name': SITE_NAME,
          'url': SITE_URL,
          'description': SITE_DESC,
          'inLanguage': 'en-GB',
          'potentialAction': {
            '@type': 'SearchAction',
            'target': { '@type': 'EntryPoint', 'urlTemplate': SITE_URL + '/?q={search_term_string}' },
            'query-input': 'required name=search_term_string',
          },
        },
      ],
    })],
  ],

  // Each page is its own canonical URL (cleanUrls form): index.md → /,
  // v0.6/storage/index.md → /v0.6/storage/, v0.6/tour.md → /v0.6/tour.
  transformPageData(pageData) {
    const path = pageData.relativePath.replace(/index\.md$/, '').replace(/\.md$/, '')
    pageData.frontmatter.head ??= []
    pageData.frontmatter.head.push(['link', { rel: 'canonical', href: `${SITE_URL}/${path}` }])
  },

  cleanUrls: true,
  lastUpdated: true,
  sitemap: { hostname: SITE_URL },

  // Vivid, high-contrast Shiki highlighting (the default github-light reads
  // near-monochrome for SQL). VS Code Light+/Dark+ give distinct keyword,
  // type, string, and function colors.
  markdown: {
    theme: { light: 'light-plus', dark: 'dark-plus' },
  },

  themeConfig: {
    // A mark per theme: the glyph is one triple — a subject, what it is,
    // and what it points at — and it has to read at 20px in the header.
    logo: { light: '/mark.light.svg', dark: '/mark.dark.svg', alt: '' },
    // siteTitle is rendered with v-html, so the wordmark can be two-tone the
    // way both sister sites set theirs.
    siteTitle: '<span class="wm"><b>pg</b>RDF</span>',

    // Three entries. The logo is home; everything else is reached from a
    // section index, the way fastwsp.com is built.
    nav: [
      { text: 'Mechanics',   link: '/mechanics/', activeMatch: '^/mechanics/' },
      {
        text: 'The console',
        activeMatch: '^/(console|review)/',
        items: [
          { text: 'What it does',    link: '/console/' },
          { text: 'A design review', link: '/review/' },
        ],
      },
      {
        text: 'Reference',
        activeMatch: '^/(lld|v0\\.6)/',
        items: [
          { text: 'How it is built',   link: '/lld/' },
          { text: 'The tour',          link: '/v0.6/tour' },
        ],
      },
      {
        text: 'Releases',
        items: [
          { text: 'Release notes',          link: 'https://github.com/styk-tv/pgRDF/releases' },
          { text: 'Artifacts and digests',  link: 'https://github.com/styk-tv/pgRDF/blob/main/LATEST.md' },
          { text: 'CHANGELOG',              link: 'https://github.com/styk-tv/pgRDF/blob/main/CHANGELOG.md' },
        ],
      },
    ],

    sidebar: {
      '/mechanics/': [
        {
          text: 'Mechanics',
          items: [{ text: 'All the mechanics', link: '/mechanics/' }],
        },
        {
          text: 'Judging a graph',
          items: [
            { text: 'Watch it reason',              link: '/mechanics/watch-it-reason' },
            { text: 'A report is a list of reasons', link: '/mechanics/watch-it-judge' },
            { text: 'The pass that means nothing',   link: '/mechanics/empty-pass' },
            { text: 'Validate after you reason',     link: '/mechanics/validate-after-reasoning' },
            { text: 'The engine refuses',            link: '/mechanics/strict-mode' },
            { text: 'A verdict for the empty case',  link: '/mechanics/vacuous-verdict' },
            { text: 'A warning is not a warning',    link: '/mechanics/a-warning-is-not-a-warning' },
            { text: 'The shape that was off',        link: '/mechanics/the-shape-that-was-off' },
            { text: 'The shape wanted an integer',  link: '/mechanics/the-shape-wanted-an-integer' },
            { text: 'The dry run has two answers', link: '/mechanics/the-dry-run-has-two-answers' },
            { text: 'Two people, one email',       link: '/mechanics/two-people-one-email' },
            { text: 'What the count counts',         link: '/mechanics/what-the-count-sees' },
            { text: 'Nothing rests on nothing',      link: '/mechanics/nothing-rests-on-nothing' },
            { text: 'How a shape finds work',        link: '/mechanics/shape-targets' },
          ],
        },
        {
          text: 'What reasoning is for',
          items: [
            { text: 'Facts you did not write',       link: '/mechanics/what-reasoning-added' },
            { text: 'Closure is a fixpoint',         link: '/mechanics/closure-is-a-fixpoint' },
            { text: 'Where SPARQL becomes SQL',      link: '/mechanics/sparql-becomes-sql' },
            { text: 'A typo compiles',               link: '/mechanics/a-typo-compiles' },
            { text: 'Where the time goes',            link: '/mechanics/where-the-time-goes' },
            { text: 'Two files, one graph',             link: '/mechanics/two-files-one-graph' },
            { text: 'It prints the same',              link: '/mechanics/it-prints-the-same' },
            { text: 'Every row was true',             link: '/mechanics/every-row-was-true' },
            { text: 'The walk that stopped',          link: '/mechanics/the-walk-that-stopped' },
            { text: 'One word, two thousand rows',    link: '/mechanics/one-word-two-thousand-rows' },
            { text: 'Which graph answered?',           link: '/mechanics/which-graph-answered' },
            { text: 'The list came back shuffled',    link: '/mechanics/the-list-came-back-shuffled' },
            { text: 'Domain and range do not check', link: '/mechanics/domain-and-range' },
            { text: 'Absence is not denial',         link: '/mechanics/absence-is-not-denial' },
          ],
        },
        {
          text: 'Failure as a signal',
          items: [
            { text: 'The loop, and where it stops', link: '/mechanics/the-loop' },
            { text: 'A slice has a rim', link: '/mechanics/watch-it-carve' },
            { text: 'A refusal is not a fault', link: '/mechanics/refusal-or-fault' },
            { text: 'The code names who acts', link: '/mechanics/who-acts' },
            { text: 'Failure as a routing decision', link: '/mechanics/typed-refusal' },
          ],
        },
        {
          text: 'Check it yourself',
          items: [
            { text: 'Run a query here',              link: '/mechanics/run-a-query-here' },
          ],
        },
      ],
      '/review/': [
      {
        text: 'A design review',
        items: [
          { text: 'How this was done',      link: '/review/' },
          { text: 'It tells you what it hid', link: '/review/it-tells-you-what-it-hid' },
          { text: '“Named by — it said so”', link: '/review/named-by-it-said-so' },
          { text: 'Coverage in the chrome', link: '/review/coverage-in-the-chrome' },
          { text: 'The method is on screen', link: '/review/the-method-is-on-screen' },
          { text: 'Where it asks a lot',    link: '/review/where-it-asks-a-lot' },
        ],
      },
    ],
    '/lld/': [
      {
        text: 'How it is built',
        items: [
          { text: 'Read this first',            link: '/lld/' },
          { text: 'Two tables, and that is it', link: '/lld/two-tables' },
          { text: 'The dictionary',             link: '/lld/the-dictionary' },
          { text: 'Three caches deep',          link: '/lld/three-caches' },
          { text: 'A graph is a partition',     link: '/lld/partitions-are-graphs' },
          { text: 'One boolean apart',          link: '/lld/one-boolean-apart' },
          { text: 'Four phases, four backends', link: '/lld/the-staged-loader' },
          { text: 'What a digest proves',       link: '/lld/what-a-digest-proves' },
          { text: 'Counting without waiting',   link: '/lld/counting-without-waiting' },
          { text: 'The stable surface',         link: '/lld/the-stable-surface' },
        ],
      },
    ],
    '/console/': [
        {
          text: 'The console',
          items: [
            { text: 'All of the console',  link: '/console/' },
            { text: 'At a glance',         link: '/console/at-a-glance' },
            { text: 'The catalog',         link: '/console/catalog' },
            { text: 'Inside a graph',      link: '/console/inside-a-graph' },
            { text: 'Ask',                 link: '/console/ask' },
            { text: 'Shapes',              link: '/console/shapes' },
            { text: 'Compare',             link: '/console/compare' },
            { text: 'Agents',              link: '/console/mcp-agents' },
            { text: 'Getting around',      link: '/console/getting-around' },
            { text: 'The workbench',       link: '/console/workbench' },
            { text: 'Running it',          link: '/console/running' },
            { text: 'By pgRDF capability', link: '/console/by-capability' },
          ],
        },
        {
          text: 'How it is built to be read',
          items: [
            { text: 'Where each number comes from', link: '/console/where-numbers-come-from' },
            { text: 'A view you can cite',          link: '/console/a-view-you-can-cite' },
          ],
        },
        {
          text: 'For agents',
          items: [
            { text: 'The door an agent comes through', link: '/console/mcp' },
            { text: 'Twenty-two tools',                link: '/console/mcp-tools' },
            { text: 'The eight that change nothing',   link: '/console/mcp-reads' },
            { text: 'What changes state',              link: '/console/mcp-writes' },
            { text: 'When the write is a parameter',   link: '/console/mcp-conditional' },
            { text: 'Two kinds of no',                 link: '/console/mcp-refusals' },
            { text: 'The MCP panel',                   link: '/console/mcp-agents' },
            { text: 'One list, two doors',             link: '/console/one-list-two-doors' },
          ],
        },
      ],
      // Scoped to '/v0.6/', not '/'. A '/' key is a prefix match, so it also
      // claimed the landing page and handed it both rails. The reference tree
      // is the deep end of the site; it should not be the first thing seen.
      '/v0.6/': [
        {
          text: 'Getting started',
          items: [
            { text: 'Introduction',      link: '/' },
            { text: 'Install',           link: '/v0.6/operations/install' },
            { text: 'Ten-minute tour',   link: '/v0.6/tour' },
            { text: 'The four pillars',  link: '/v0.6/pillars' },
          ],
        },
        {
          text: 'Load and store',
          collapsed: true,
          items: [
            { text: 'Overview',                                link: '/v0.6/storage/' },
            { text: 'Load files',                              link: '/v0.6/storage/load-turtle' },
            { text: 'Load from SQL strings',                   link: '/v0.6/storage/parse-turtle' },
            { text: 'Bulk loading',                            link: '/v0.6/storage/bulk-ingest' },
            { text: 'Staged bulk loader',                      link: '/v0.6/storage/staged-loader' },
            { text: 'Load reports',                            link: '/v0.6/storage/verbose-stats' },
            { text: 'Named graphs',                            link: '/v0.6/storage/named-graphs' },
            { text: 'Graph partitions',                        link: '/v0.6/storage/graph-partitions' },
            { text: 'Term types',                              link: '/v0.6/storage/term-types' },
            { text: 'Hexastore + dictionary',                  link: '/v0.6/storage/hexastore' },
            { text: 'Shared term cache',                       link: '/v0.6/storage/shmem-cache' },
            {
              text: 'Graph lifecycle',
              collapsed: true,
              items: [
                { text: 'Overview',     link: '/v0.6/storage/lifecycle' },
                { text: 'drop_graph',   link: '/v0.6/storage/drop-graph' },
                { text: 'clear_graph',  link: '/v0.6/storage/clear-graph' },
                { text: 'copy_graph',   link: '/v0.6/storage/copy-graph' },
                { text: 'move_graph',   link: '/v0.6/storage/move-graph' },
              ],
            },
          ],
        },
        {
          text: 'Query (SPARQL 1.1)',
          collapsed: true,
          items: [
            { text: 'Overview',                          link: '/v0.6/query/' },
            { text: 'BGP joins',                         link: '/v0.6/query/bgp-joins' },
            { text: 'FILTER',                            link: '/v0.6/query/filter' },
            { text: 'OPTIONAL',                          link: '/v0.6/query/optional' },
            { text: 'UNION',                             link: '/v0.6/query/union' },
            { text: 'MINUS',                             link: '/v0.6/query/minus' },
            { text: 'Aggregates + GROUP BY',             link: '/v0.6/query/aggregates' },
            { text: 'HAVING',                            link: '/v0.6/query/having' },
            { text: 'BIND',                              link: '/v0.6/query/bind' },
            { text: 'Solution modifiers',                link: '/v0.6/query/modifiers' },
            { text: 'ASK',                               link: '/v0.6/query/ask' },
            { text: 'GRAPH <iri> { … }',                 link: '/v0.6/query/graph-clause' },
            { text: 'SPARQL UPDATE',                     link: '/v0.6/query/update' },
            { text: 'CONSTRUCT and DESCRIBE',            link: '/v0.6/query/construct' },
            { text: 'Property paths',                    link: '/v0.6/query/property-paths' },
            { text: 'Inspect a query',                   link: '/v0.6/query/sparql-parse' },
            { text: 'Errors and refusals',               link: '/v0.6/query/error-contract' },
            { text: 'Not supported yet',                 link: '/v0.6/query/roadmap' },
          ],
        },
        {
          text: 'Reason (OWL 2 RL / RDFS)',
          collapsed: true,
          items: [
            { text: 'Overview',                          link: '/v0.6/inference/' },
            { text: 'Mental model',                      link: '/v0.6/inference/mental-model' },
            { text: 'Worked example',                    link: '/v0.6/inference/example' },
            { text: 'OWL 2 RL rule set',                 link: '/v0.6/inference/owl-rl-rules' },
            { text: 'Idempotence and scheduling',        link: '/v0.6/inference/idempotence' },
            { text: 'Reasoning profiles',                link: '/v0.6/inference/profile-selector' },
            { text: 'Scale of reasoning',                link: '/v0.6/inference/scale' },
          ],
        },
        {
          text: 'Validate (SHACL)',
          collapsed: true,
          items: [
            { text: 'Overview',                          link: '/v0.6/validation/' },
            { text: 'Mental model',                      link: '/v0.6/validation/mental-model' },
            { text: 'Worked example',                    link: '/v0.6/validation/example' },
            { text: 'SHACL Core components',             link: '/v0.6/validation/shacl-components' },
            { text: 'Report as data',                    link: '/v0.6/validation/report-as-data' },
            { text: 'SHACL-SPARQL',                      link: '/v0.6/validation/shacl-sparql' },
          ],
        },
        {
          text: 'Graphs and identity',
          collapsed: true,
          items: [
            { text: 'Managing graphs',                   link: '/v0.6/graphs/' },
            { text: 'Identity and export',               link: '/v0.6/identity/' },
          ],
        },
        {
          text: 'Operate',
          collapsed: true,
          items: [
            { text: 'Overview',                          link: '/v0.6/operations/' },
            { text: 'Errors and diagnostics',            link: '/v0.6/operations/errors' },
            { text: 'Counters and health',               link: '/v0.6/operations/stats' },
            { text: 'Cache control',                     link: '/v0.6/operations/cache-control' },
            { text: 'Plan cache',                        link: '/v0.6/operations/plan-cache' },
            { text: 'Composing with SQL',                link: '/v0.6/operations/sql-composition' },
            { text: 'Supported platforms',               link: '/v0.6/operations/multi-pg' },
          ],
        },
        {
          text: 'Processes and patterns',
          collapsed: true,
          items: [
            { text: 'Overview',                       link: '/v0.6/process/' },
            { text: 'Building a chain',               link: '/v0.6/process/building-a-chain' },
            { text: 'Choosing a process',             link: '/v0.6/process/choosing' },
            {
              text: 'The verbs',
              collapsed: true,
              items: [
                { text: 'Import',    link: '/v0.6/process/import' },
                { text: 'Seal',      link: '/v0.6/process/seal' },
                { text: 'Carve',     link: '/v0.6/process/carve' },
                { text: 'Query',     link: '/v0.6/process/query' },
                { text: 'Reason',    link: '/v0.6/process/reason' },
                { text: 'Validate',  link: '/v0.6/process/validate' },
                { text: 'Unload',    link: '/v0.6/process/unload' },
              ],
            },
            {
              text: 'Patterns',
              collapsed: true,
              items: [
                { text: 'Load → Query',            link: '/v0.6/process/pattern-load-query' },
                { text: 'Load → Reason → Query',   link: '/v0.6/process/pattern-reason' },
                { text: 'Load → Validate → Query', link: '/v0.6/process/pattern-validate' },
                { text: 'Ingest → Carve → Reason', link: '/v0.6/process/pattern-carve' },
              ],
            },
          ],
        },
        {
          text: 'Clients',
          collapsed: true,
          items: [
            { text: 'Python',                link: '/v0.6/clients/python' },
            { text: 'Node.js / TypeScript',  link: '/v0.6/clients/typescript' },
            { text: 'Go',                    link: '/v0.6/clients/go' },
            { text: 'Rust',                  link: '/v0.6/clients/rust' },
          ],
        },
        {
          text: 'Reference',
          collapsed: true,
          items: [
            { text: 'Function reference',    link: '/v0.6/reference/functions' },
            { text: 'Scale & benchmarks',    link: '/v0.6/scale/' },
            { text: 'Roadmap',               link: '/v0.6/roadmap/' },
          ],
        },
        {
          text: 'Internals',
          collapsed: true,
          items: [
            { text: 'Overview',              link: '/v0.6/internals/' },
            { text: 'Architecture',          link: '/v0.6/internals/architecture' },
            { text: 'Storage',               link: '/v0.6/internals/storage' },
            { text: 'Query engine',          link: '/v0.6/internals/query' },
            { text: 'Inference',             link: '/v0.6/internals/inference' },
            { text: 'Validation',            link: '/v0.6/internals/validation' },
            { text: 'Packaging',             link: '/v0.6/internals/packaging' },
            { text: 'Development',           link: '/v0.6/internals/development' },
            { text: 'Testing',               link: '/v0.6/internals/testing' },
            { text: 'Release pipeline',      link: '/v0.6/internals/release' },
            { text: 'Recipes',               link: '/v0.6/internals/recipes' },
          ],
        },
      ],
    },

    socialLinks: [
      { icon: 'github', link: 'https://github.com/styk-tv/pgRDF' },
    ],

    // Right-hand "On this page" nav shows H2 + H3, so per-UDF sections
    // surface as anchors instead of being buried in reference tables.
    outline: { level: [2, 3], label: 'On this page' },

    search: { provider: 'local' },

    editLink: {
      pattern: 'https://github.com/styk-tv/pgrdf.styk.tv/edit/main/docs/:path',
      text: 'Edit this page on GitHub',
    },

    footer: {
      message: 'pgRDF is released under the MIT license. Documentation built with VitePress, served via GitHub Pages.',
      copyright: 'Copyright © 2026 Peter Styk',
    },
  },
}))
