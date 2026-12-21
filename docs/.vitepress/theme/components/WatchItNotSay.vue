<script setup>
// Two files, one triple apart. The same query over both returns a different
// list of people "without an email" — with nothing retracted. That is the open
// world, shown rather than asserted.
import StepFigure from './StepFigure.vue'

const SRC = [
  'ex:alice a foaf:Person ;',
  '  foaf:name "Alice" ;',
  '  foaf:mbox <mailto:alice@ex.org> .',
  '',
  'ex:bob a foaf:Person ;',
  '  foaf:name "Bob" .',
  '',
  'ex:carol a foaf:Person ;',
  '  foaf:name "Carol" .',
  '',
  '# later, from somewhere else',
  'ex:bob foaf:mbox <mailto:bob@ex.org> .',
]
const LATER = [10, 11]

const PRE = `PREFIX ex:   <http://example.org/>
PREFIX foaf: <http://xmlns.com/foaf/0.1/>
`
const SILENT = 'SELECT ?who WHERE {\n  ?who a foaf:Person .\n  FILTER NOT EXISTS { ?who foaf:mbox ?m }\n} ORDER BY ?who'
const HAS    = 'SELECT ?who WHERE { ?who a foaf:Person ; foaf:mbox ?m } ORDER BY ?who'
const COUNT  = 'SELECT (COUNT(*) AS ?triples) WHERE { ?s ?p ?o }'

const NODES = [
  { id:'alice', t:'ex:alice', x:46,  y:40,  w:84,  k:'ind' },
  { id:'bob',   t:'ex:bob',   x:300, y:40,  w:70,  k:'ind' },
  { id:'carol', t:'ex:carol', x:520, y:40,  w:82,  k:'ind' },
  { id:'aN',    t:'"Alice"',  x:24,  y:140, w:74,  k:'lit' },
  { id:'bN',    t:'"Bob"',    x:280, y:140, w:64,  k:'lit' },
  { id:'cN',    t:'"Carol"',  x:514, y:140, w:76,  k:'lit' },
  { id:'aM',    t:'alice@ex.org', x:118, y:244, w:128, k:'lit' },
  { id:'bM',    t:'bob@ex.org',   x:332, y:244, w:116, k:'lit', only:'r1' },
  { id:'bQ',    t:'?',            x:362, y:244, w:46,  k:'hush', only:'r0' },
  { id:'cQ',    t:'?',            x:542, y:244, w:46,  k:'hush' },
]
const H = 30
const N = (id) => NODES.find(n => n.id === id)
const cx = (n) => n.x + n.w / 2
const cy = (n) => n.y + H / 2

const EDGES = [
  { id:'aNe', a:'alice', b:'aN', l:'name' },
  { id:'bNe', a:'bob',   b:'bN', l:'name' },
  { id:'cNe', a:'carol', b:'cN', l:'name' },
  { id:'aMe', a:'alice', b:'aM', l:'mbox', g:'mbox' },
  { id:'bMe', a:'bob',   b:'bM', l:'mbox', g:'mbox', only:'r1', fresh:true },
  { id:'bQe', a:'bob',   b:'bQ', l:'',     g:'hush', only:'r0' },
  { id:'cQe', a:'carol', b:'cQ', l:'',     g:'hush' },
]
function geo (e) {
  const A = N(e.a), B = N(e.b)
  const ax = cx(A), ay = cy(A), bx = cx(B), by = cy(B)
  const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1
  const ux = dx / len, uy = dy / len
  const edge = (n) => Math.min(Math.abs(ux) < 1e-6 ? 1e9 : (n.w / 2 + 4) / Math.abs(ux),
                               Math.abs(uy) < 1e-6 ? 1e9 : (H / 2 + 4) / Math.abs(uy))
  const x0 = ax + ux * edge(A), y0 = ay + uy * edge(A)
  const x1 = bx - ux * edge(B), y1 = by - uy * edge(B)
  return { d:`M${x0.toFixed(1)} ${y0.toFixed(1)} L${x1.toFixed(1)} ${y1.toFixed(1)}`,
           mx:(x0 + x1) / 2, my:(y0 + y1) / 2 - 5 }
}
const GEO = Object.fromEntries(EDGES.map(e => [e.id, geo(e)]))

const STEPS = [
  { file:'open.r0.nt', v:'r0', hi:[0,1,2,4,5,7,8], fut:LATER,
    lead:'Seven triples.',
    cap:'Three people, three names, one email address. Nothing here is a claim about who does or does not have email — it is a list of things somebody wrote down.',
    q:COUNT, expect:{ vars:['triples'], rows:[['7']] } },

  { file:'open.r0.nt', v:'r0', hi:[2], fut:LATER, lit:'mbox',
    lead:'Ask who has one.',
    cap:'Exactly one comes back, and that answer is solid: the graph does assert Alice’s address, so Alice has one.',
    q:HAS, expect:{ vars:['who'], rows:[['http://example.org/alice']] } },

  { file:'open.r0.nt', v:'r0', hi:[4,5,7,8], fut:LATER, lit:'hush',
    lead:'Now ask the other way, and read the answer carefully.',
    cap:'Two names come back. This query did not ask who has no email — there is no way to ask that. It asked who the graph does not say has one. Those are different questions with the same two rows.',
    q:SILENT, expect:{ vars:['who'], rows:[['http://example.org/bob'],['http://example.org/carol']] } },

  { file:'open.r1.nt', v:'r1', hi:LATER, lit:'mbox',
    lead:'A triple arrives from somewhere else.',
    cap:'Eight now. Nothing was corrected, nothing withdrawn, no row rewritten. One fact was added to a graph that never claimed to be finished.',
    q:COUNT, expect:{ vars:['triples'], rows:[['8']] } },

  { file:'open.r1.nt', v:'r1', hi:[7,8], lit:'hush',
    lead:'The same query. The same engine. A shorter answer.',
    cap:'Bob left the list without a single thing about Bob being retracted. An answer that can shrink when you only ever add was never a fact about the world.',
    q:SILENT, expect:{ vars:['who'], rows:[['http://example.org/carol']] } },

  { file:'open.r1.nt', v:'r1', hi:[2,11], lit:'mbox',
    lead:'Both directions, one last time.',
    cap:'“Who has one” grew, and grows only. “Who we have not been told about” shrank. The first is about people; the second is about this file, on this day — which is still useful, as long as you know which one you printed.',
    q:HAS, expect:{ vars:['who'], rows:[['http://example.org/alice'],['http://example.org/bob']] } },
]

const here = (x, step) => !x.only || x.only === step.v
const lit  = (x, step) => step.lit && step.lit === x.g
</script>

<template>
<StepFigure :steps="STEPS" :source="SRC" :prefixes="PRE"
            source-title="PEOPLE.TTL" out-title="WHAT THE FILE SAYS"
            view-box="0 0 700 300">
  <template #stage="{ step }">
    <defs>
      <marker id="wnA" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto">
        <path d="M0 0 L8 4 L0 8 z" fill="currentColor"/>
      </marker>
    </defs>

    <g v-for="e in EDGES" :key="e.id" v-show="here(e, step)"
       :class="['wn-ed', e.g, { on: lit(e, step),
                                fresh: e.fresh && step.v === 'r1' }]">
      <path :d="GEO[e.id].d" :marker-end="e.g === 'hush' ? null : 'url(#wnA)'"/>
      <text v-if="e.l" :x="GEO[e.id].mx" :y="GEO[e.id].my">{{ e.l }}</text>
    </g>

    <g v-for="n in NODES" :key="n.id" v-show="here(n, step)"
       :class="['wn-nd', n.k, { on: step.lit === 'mbox' && n.id.endsWith('M'),
                                ping: n.k === 'hush' && step.lit === 'hush' }]">
      <rect :x="n.x" :y="n.y" :width="n.w" :height="H" rx="7"/>
      <text :x="cx(n)" :y="n.y + 20">{{ n.t }}</text>
    </g>

    <text class="wn-key" x="8" y="294" style="text-anchor:start">{{ step.lit === 'hush'
      ? '?  — the graph is silent here. Silent is not “no”.'
      : step.v === 'r1' ? 'open.r1.nt — one triple larger, nothing retracted'
      : 'open.r0.nt — what somebody wrote down' }}</text>
  </template>
</StepFigure>
</template>

<style scoped>
:deep(.wn-ed){color:var(--pg-rule2);transition:color .45s}
:deep(.wn-ed path){fill:none;stroke:currentColor;stroke-width:1.5}
:deep(.wn-ed text){font-size:9.5px;fill:currentColor}
:deep(.wn-ed.on){color:var(--pg-accent)}
:deep(.wn-ed.on path){stroke-width:2.2}
:deep(.wn-ed.hush path){stroke-dasharray:2 5;stroke-width:1.4}
:deep(.wn-ed.fresh){color:var(--pg-shipped)}
:deep(.wn-ed.fresh path){stroke-width:2.4}

:deep(.wn-nd rect){fill:var(--pg-bg2);stroke:var(--pg-rule2);stroke-width:1.4;transition:stroke .45s,fill .45s}
:deep(.wn-nd text){font-size:11.5px;fill:var(--pg-fg);transition:fill .45s}
:deep(.wn-nd.lit rect){stroke:var(--pg-t-lit)}
:deep(.wn-nd.lit text){fill:var(--pg-t-lit)}
:deep(.wn-nd.hush rect){fill:none;stroke-dasharray:4 4}
:deep(.wn-nd.hush text){font-size:14px;font-weight:700}
:deep(.wn-nd.ping rect){stroke:var(--pg-measured);stroke-width:2.2}
:deep(.wn-nd.ping text){fill:var(--pg-measured)}
:deep(.wn-nd.on rect){stroke-width:2.2}
:deep(.wn-key){font-size:9.5px;fill:var(--pg-dim)}
</style>
