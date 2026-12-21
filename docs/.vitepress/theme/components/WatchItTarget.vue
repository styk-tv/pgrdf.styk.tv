<script setup>
// Four target kinds over one graph, before and after reasoning. Three of them
// select the same nodes either way. One does not — and that one is the one
// everybody reaches for first. Both files are published; every step re-asks.
import StepFigure from './StepFigure.vue'

const SRC = [
  'ex:ByClass a sh:NodeShape ;',
  '  sh:targetClass foaf:Person .',
  '',
  'ex:ByNode a sh:NodeShape ;',
  '  sh:targetNode ex:alice .',
  '',
  'ex:BySubjects a sh:NodeShape ;',
  '  sh:targetSubjectsOf ex:worksOn .',
  '',
  'ex:ByObjects a sh:NodeShape ;',
  '  sh:targetObjectsOf ex:worksOn .',
]

const PRE = `PREFIX ex:   <http://example.org/>
PREFIX foaf: <http://xmlns.com/foaf/0.1/>
`

const NODES = [
  { id:'Engineer', t:'ex:Engineer', x:40,  y:36,  w:104, k:'cls' },
  { id:'Person',   t:'foaf:Person', x:300, y:36,  w:108, k:'cls' },
  { id:'alice',    t:'ex:alice',    x:40,  y:150, w:84,  k:'ind' },
  { id:'bob',      t:'ex:bob',      x:186, y:150, w:70,  k:'ind' },
  { id:'carol',    t:'ex:carol',    x:318, y:150, w:82,  k:'ind' },
  { id:'apollo',   t:'ex:apollo',   x:160, y:268, w:88,  k:'ind' },
  { id:'zenith',   t:'ex:zenith',   x:430, y:268, w:88,  k:'ind' },
]
const H = 30
const N = (id) => NODES.find(n => n.id === id)
const cx = (n) => n.x + n.w / 2
const cy = (n) => n.y + H / 2

// r:1 means the triple only exists after reasoning
const EDGES = [
  { id:'sub', a:'Engineer', b:'Person', l:'subClassOf', r:0 },
  { id:'at',  a:'alice', b:'Engineer', l:'a', r:0 },
  { id:'bt',  a:'bob',   b:'Engineer', l:'a', r:0 },
  { id:'ct',  a:'carol', b:'Person',   l:'a', r:0 },
  { id:'ap',  a:'alice', b:'Person',   l:'a', r:1 },
  { id:'bp',  a:'bob',   b:'Person',   l:'a', r:1 },
  { id:'aw',  a:'alice', b:'apollo',   l:'worksOn', r:0, w:true },
  { id:'bw',  a:'bob',   b:'zenith',   l:'worksOn', r:0, w:true },
  { id:'cw',  a:'carol', b:'apollo',   l:'worksOn', r:0, w:true },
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

const iri = (s) => 'http://example.org/' + s
const STEPS = [
  { file:'targets.r0.nt', round:0, hi:[],
    lead:'One graph, as written.',
    cap:'Seven triples. Two engineers, one person, and a line of vocabulary saying every Engineer is a Person — which nothing has acted on yet.',
    q:'SELECT (COUNT(*) AS ?triples) WHERE { ?s ?p ?o }',
    expect:{ vars:['triples'], rows:[['7']] } },

  { file:'targets.r0.nt', round:0, hi:[0,1], pick:['carol'],
    lead:'sh:targetClass, before anything has been reasoned.',
    cap:'One node. Carol was typed foaf:Person by hand; Alice and Bob were typed ex:Engineer, and nothing has yet worked out that this makes them People too.',
    q:'SELECT ?node WHERE { ?node a foaf:Person } ORDER BY ?node',
    expect:{ vars:['node'], rows:[[iri('carol')]] } },

  { file:'targets.r0.nt', round:0, hi:[3,4], pick:['alice'],
    lead:'sh:targetNode selects what it names.',
    cap:'Alice, because the shape said ex:alice. There is nothing to work out and nothing that could change the answer — which is its whole appeal, and its whole problem.',
    q:'SELECT ?node WHERE { VALUES ?node { ex:alice } }',
    expect:{ vars:['node'], rows:[[iri('alice')]] } },

  { file:'targets.r0.nt', round:0, hi:[6,7], pick:['alice','bob','carol'], lit:'w',
    lead:'sh:targetSubjectsOf reads the left of an arrow.',
    cap:'Everybody who works on something — three nodes, found by pattern-matching triples that are present. No ontology was consulted.',
    q:'SELECT DISTINCT ?node WHERE { ?node ex:worksOn ?o } ORDER BY ?node',
    expect:{ vars:['node'], rows:[[iri('alice')],[iri('bob')],[iri('carol')]] } },

  { file:'targets.r0.nt', round:0, hi:[9,10], pick:['apollo','zenith'], lit:'w',
    lead:'sh:targetObjectsOf reads the right of the same arrow.',
    cap:'The two projects. Note it selects nodes nobody gave a type to at all — being the object of ex:worksOn is the entire qualification.',
    q:'SELECT DISTINCT ?node WHERE { ?s ex:worksOn ?node } ORDER BY ?node',
    expect:{ vars:['node'], rows:[[iri('apollo')],[iri('zenith')]] } },

  { file:'targets.r1.nt', round:1, hi:[0,1], pick:['alice','bob','carol'],
    lead:'Now reason, and ask the first one again.',
    cap:'Three. Two triples arrived and the shape’s reach went from one node to all three — without the shape being edited. Ask the other three again and they return exactly what they returned before.',
    q:'SELECT ?node WHERE { ?node a foaf:Person } ORDER BY ?node',
    expect:{ vars:['node'], rows:[[iri('alice')],[iri('bob')],[iri('carol')]] } },
]

const shown  = (e, step) => e.r <= step.round
const picked = (id, step) => (step.pick || []).includes(id)
</script>

<template>
<StepFigure :steps="STEPS" :source="SRC" :prefixes="PRE"
            source-title="TARGETS.SHAPES.TTL" out-title="WHAT IT SELECTS"
            view-box="0 0 700 320">
  <template #stage="{ step }">
    <defs>
      <marker id="wtA" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto">
        <path d="M0 0 L8 4 L0 8 z" fill="currentColor"/>
      </marker>
    </defs>

    <g v-for="e in EDGES" :key="e.id" v-show="shown(e, step)"
       :class="['wt-ed', { fresh: e.r === 1 && step.round === 1,
                           on: step.lit === 'w' && e.w }]">
      <path :d="GEO[e.id].d" marker-end="url(#wtA)"/>
      <text :x="GEO[e.id].mx" :y="GEO[e.id].my">{{ e.l }}</text>
    </g>

    <g v-for="n in NODES" :key="n.id"
       :class="['wt-nd', n.k, { pick: picked(n.id, step) }]">
      <rect :x="n.x" :y="n.y" :width="n.w" :height="H" rx="7"/>
      <text :x="cx(n)" :y="n.y + 20">{{ n.t }}</text>
    </g>

    <text class="wt-key" x="8" y="314" style="text-anchor:start">{{ step.round === 1
      ? 'targets.r1.nt — the same graph, reasoned: two triples more'
      : 'targets.r0.nt — exactly what was written down' }}</text>
  </template>
</StepFigure>
</template>

<style scoped>
:deep(.wt-ed){color:var(--pg-rule2);transition:color .45s}
:deep(.wt-ed path){fill:none;stroke:currentColor;stroke-width:1.5}
:deep(.wt-ed text){font-size:9.5px;fill:currentColor}
:deep(.wt-ed.on){color:var(--pg-dim)}
:deep(.wt-ed.on path){stroke-width:2.2}
:deep(.wt-ed.fresh){color:var(--pg-accent)}
:deep(.wt-ed.fresh path){stroke-width:2.4;stroke-dasharray:5 3}

:deep(.wt-nd rect){fill:var(--pg-bg2);stroke:var(--pg-rule2);stroke-width:1.4;transition:stroke .45s,fill .45s}
:deep(.wt-nd text){font-size:11.5px;fill:var(--pg-fg);transition:fill .45s}
:deep(.wt-nd.cls rect){stroke:var(--pg-t-class)}
:deep(.wt-nd.cls text){fill:var(--pg-t-class)}
:deep(.wt-nd.pick rect){fill:var(--pg-t-shape-bg);stroke:var(--pg-t-shape);stroke-width:2.4}
:deep(.wt-nd.pick text){fill:var(--pg-t-shape)}
:deep(.wt-key){font-size:9.5px;fill:var(--pg-dim)}
</style>
