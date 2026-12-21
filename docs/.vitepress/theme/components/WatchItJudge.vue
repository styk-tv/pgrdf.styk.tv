<script setup>
// One shape, three people, and the report pgRDF actually returned for them on a
// live bench: conforms false, 3 focus nodes, 2 results. Each step re-asks the
// constraint as plain SPARQL and checks it finds exactly the nodes the engine
// named.
import StepFigure from './StepFigure.vue'

const SRC = [
  'ex:PersonShape a sh:NodeShape ;',
  '  sh:targetClass foaf:Person ;',
  '',
  '  sh:property [',
  '    sh:path foaf:name ;',
  '    sh:minCount 1 ;',
  '    sh:message',
  '      "every person needs a name" ;',
  '  ] ;',
  '',
  '  sh:property [',
  '    sh:path ex:worksOn ;',
  '    sh:class ex:Project ;',
  '    sh:message',
  '      "worksOn must point at a Project" ;',
  '  ] .',
]

const PRE = `PREFIX ex:   <http://example.org/>
PREFIX foaf: <http://xmlns.com/foaf/0.1/>
`

const NODES = [
  { id:'alice',   t:'ex:alice',    x:40,  y:58,  w:84, k:'ind' },
  { id:'bob',     t:'ex:bob',      x:296, y:58,  w:70, k:'ind' },
  { id:'carol',   t:'ex:carol',    x:516, y:58,  w:82, k:'ind' },
  { id:'aName',   t:'"Alice"',     x:24,  y:160, w:74, k:'lit' },
  { id:'none',    t:'no name',     x:286, y:160, w:88, k:'gap' },
  { id:'cName',   t:'"Carol"',     x:388, y:168, w:76, k:'lit' },
  { id:'apollo',  t:'ex:apollo',   x:120, y:258, w:88, k:'ind' },
  { id:'teatime', t:'ex:teatime',  x:494, y:258, w:96, k:'ind' },
  { id:'Project', t:'ex:Project',  x:104, y:352, w:96, k:'cls' },
  { id:'Ritual',  t:'ex:Ritual',   x:496, y:352, w:88, k:'cls' },
]
const H = 30
const N = (id) => NODES.find(n => n.id === id)
const cx = (n) => n.x + n.w / 2
const cy = (n) => n.y + H / 2

const EDGES = [
  { id:'aN', a:'alice',   b:'aName',   l:'name',    g:'name' },
  { id:'bN', a:'bob',     b:'none',    l:'name',    g:'name', missing:true },
  { id:'cN', a:'carol',   b:'cName',   l:'name',    g:'name' },
  { id:'aW', a:'alice',   b:'apollo',  l:'worksOn', g:'work' },
  { id:'bW', a:'bob',     b:'apollo',  l:'worksOn', g:'work' },
  { id:'cW', a:'carol',   b:'teatime', l:'worksOn', g:'work' },
  { id:'aT', a:'apollo',  b:'Project', l:'a',       g:'work' },
  { id:'cT', a:'teatime', b:'Ritual',  l:'a',       g:'work' },
]
function geo (e) {
  const A = N(e.a), B = N(e.b)
  const ax = cx(A), ay = cy(A), bx = cx(B), by = cy(B)
  const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1
  const ux = dx / len, uy = dy / len
  const edge = (n) => Math.min(Math.abs(ux) < 1e-6 ? 1e9 : (n.w / 2 + 4) / Math.abs(ux),
                               Math.abs(uy) < 1e-6 ? 1e9 : (H / 2 + 4) / Math.abs(uy))
  const t0 = edge(A), t1 = edge(B)
  const x0 = ax + ux * t0, y0 = ay + uy * t0, x1 = bx - ux * t1, y1 = by - uy * t1
  return { d:`M${x0.toFixed(1)} ${y0.toFixed(1)} L${x1.toFixed(1)} ${y1.toFixed(1)}`,
           mx:(x0 + x1) / 2, my:(y0 + y1) / 2 - 5 }
}
const GEO = Object.fromEntries(EDGES.map(e => [e.id, geo(e)]))

const STEPS = [
  { file:'judge.data.nt', hi:[0,1], scope:['alice','bob','carol'],
    lead:'Everything the shape will judge.',
    cap:'One target class, and three people carry it. That is the coverage number — not how many triples there are, but how many nodes the shapes actually reach.',
    q:'SELECT (COUNT(DISTINCT ?who) AS ?focusNodes) WHERE { ?who a foaf:Person }',
    expect:{ vars:['focusNodes'], rows:[['3']] } },

  { file:'judge.data.nt', hi:[3,4,5,6,7], scope:['alice','bob','carol'], lit:'name',
    lead:'The first constraint asks for a name.',
    cap:'A path and a cardinality: follow foaf:name from each person, and there had better be at least one. Two of the three have one.',
    q:'SELECT ?who WHERE { ?who a foaf:Person ; foaf:name ?n } ORDER BY ?who',
    expect:{ vars:['who'], rows:[['http://example.org/alice'],['http://example.org/carol']] } },

  { file:'judge.data.nt', hi:[4,5,6,7], lit:'name', bad:['bob','none'],
    lead:'Bob has none, and the report says exactly that.',
    cap:'focusNode ex:bob, resultPath foaf:name, MinCountConstraintComponent. No offending value is named, because there is no value — the absence is the finding.',
    q:'SELECT ?who WHERE {\n  ?who a foaf:Person .\n  FILTER NOT EXISTS { ?who foaf:name ?any }\n}',
    expect:{ vars:['who'], rows:[['http://example.org/bob']] } },

  { file:'judge.data.nt', hi:[10,11,12,13,14], lit:'work', bad:['carol','teatime','Ritual'],
    lead:'A name is not the only way to fail.',
    cap:'The second constraint follows ex:worksOn and demands an ex:Project at the end of it. Carol has a name and still fails: teatime is a Ritual.',
    q:'SELECT ?who ?value WHERE {\n  ?who a foaf:Person ; ex:worksOn ?value .\n  FILTER NOT EXISTS { ?value a ex:Project }\n}',
    expect:{ vars:['who','value'], rows:[['http://example.org/carol','http://example.org/teatime']] } },

  { file:'judge.data.nt', hi:[], good:['alice','aName','apollo','Project'],
    lead:'One node of three survived both.',
    cap:'Alice is nowhere in the report. A SHACL report is not a list of nodes with marks beside them — it is a list of reasons, and passing produces no reason.',
    q:'SELECT ?who WHERE {\n  ?who a foaf:Person ; foaf:name ?n ; ex:worksOn ?p .\n  ?p a ex:Project .\n} ORDER BY ?who',
    expect:{ vars:['who'], rows:[['http://example.org/alice']] } },

  { file:'judge.data.nt', hi:[], bad:['bob','none','carol','teatime','Ritual'], good:['alice','aName','apollo','Project'],
    lead:'And all of it collapses into one bit.',
    cap:'conforms: false. True of this graph, and true of a graph with ten thousand bad rows, and true of one with a single typo. The boolean is the part you cannot act on.',
    q:'ASK {\n  ?who a foaf:Person .\n  FILTER NOT EXISTS { ?who foaf:name ?n }\n}',
    expect:{ ask: true } },
]

const lit = (e, step) => step.lit && step.lit === e.g
const isBad  = (id, step) => (step.bad  || []).includes(id)
const isGood = (id, step) => (step.good || []).includes(id)
const edgeBad = (e, step) => isBad(e.a, step) && isBad(e.b, step)
const edgeGood = (e, step) => isGood(e.a, step) && isGood(e.b, step)
</script>

<template>
<StepFigure :steps="STEPS" :source="SRC" :prefixes="PRE"
            source-title="PERSON.SHAPES.TTL" out-title="ASKED AS A QUERY"
            view-box="0 0 700 400">
  <template #stage="{ step }">
    <defs>
      <marker id="wjA" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto">
        <path d="M0 0 L8 4 L0 8 z" fill="currentColor"/>
      </marker>
    </defs>

    <g v-for="e in EDGES" :key="e.id"
       :class="['wj-ed', { lit: lit(e, step), gap: e.missing,
                           bad: edgeBad(e, step), good: edgeGood(e, step) }]">
      <path :d="GEO[e.id].d" marker-end="url(#wjA)"/>
      <text :x="GEO[e.id].mx" :y="GEO[e.id].my">{{ e.l }}</text>
    </g>

    <g v-for="n in NODES" :key="n.id"
       :class="['wj-nd', n.k, { scope: (step.scope || []).includes(n.id),
                                bad: isBad(n.id, step), good: isGood(n.id, step) }]">
      <rect :x="n.x" :y="n.y" :width="n.w" :height="H" rx="7"/>
      <text :x="cx(n)" :y="n.y + 20">{{ n.t }}</text>
      <text v-if="isBad(n.id, step) && n.k === 'ind' && n.y < 100" class="wj-mk"
            :x="n.x + n.w + 13" :y="n.y + 21">✗</text>
      <text v-else-if="isGood(n.id, step) && n.k === 'ind' && n.y < 100" class="wj-mk ok"
            :x="n.x + n.w + 13" :y="n.y + 21">✓</text>
    </g>

    <text class="wj-key" x="8" y="394" style="text-anchor:start">{{ step.lit === 'name'
      ? 'sh:path foaf:name — the first property shape'
      : step.lit === 'work' ? 'sh:path ex:worksOn, sh:class ex:Project — the second'
      : 'three focus nodes, one target class' }}</text>
  </template>
</StepFigure>
</template>

<style scoped>
:deep(.wj-ed){color:var(--pg-rule2);transition:color .45s}
:deep(.wj-ed path){fill:none;stroke:currentColor;stroke-width:1.5}
:deep(.wj-ed text){font-size:9.5px;fill:currentColor}
:deep(.wj-ed.lit){color:var(--pg-dim)}
:deep(.wj-ed.gap path){stroke-dasharray:3 4}
:deep(.wj-ed.bad){color:var(--pg-err)}
:deep(.wj-ed.bad path){stroke-width:2.2}
:deep(.wj-ed.good){color:var(--pg-shipped)}

:deep(.wj-nd rect){fill:var(--pg-bg2);stroke:var(--pg-rule2);stroke-width:1.4;transition:stroke .45s,fill .45s}
:deep(.wj-nd text){font-size:11.5px;fill:var(--pg-fg);transition:fill .45s}
:deep(.wj-nd.cls rect){stroke:var(--pg-t-class)}
:deep(.wj-nd.cls text){fill:var(--pg-t-class)}
:deep(.wj-nd.lit rect){stroke:var(--pg-t-lit)}
:deep(.wj-nd.lit text){fill:var(--pg-t-lit)}
:deep(.wj-nd.gap rect){fill:none;stroke-dasharray:4 4;stroke:var(--pg-rule2)}
:deep(.wj-nd.gap text){fill:var(--pg-dim);font-style:italic}
:deep(.wj-nd.scope rect){stroke:var(--pg-accent);stroke-width:2.2}
:deep(.wj-nd.bad rect){stroke:var(--pg-err);stroke-width:2.4}
:deep(.wj-nd.bad text){fill:var(--pg-err)}
:deep(.wj-nd.good rect){stroke:var(--pg-shipped);stroke-width:2.2}
:deep(.wj-mk){font-size:16px;font-weight:700;fill:var(--pg-err)}
:deep(.wj-mk.ok){fill:var(--pg-shipped)}
:deep(.wj-key){font-size:9.5px;fill:var(--pg-dim)}
</style>
