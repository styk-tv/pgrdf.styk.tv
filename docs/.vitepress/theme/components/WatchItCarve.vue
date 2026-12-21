<script setup>
// Six steps over one 14-triple graph and two slices pgRDF actually carved out of
// it on a live bench: max_hops 1 → 9 triples, max_hops 2 → 13, max_hops 3 → 14.
// Every step re-asks its query against the published slice, here.
import StepFigure from './StepFigure.vue'

const SRC = [
  'ex:alice a ex:Engineer ;',
  '  foaf:name "Alice" ;',
  '  foaf:knows ex:bob ;',
  '  ex:worksOn ex:apollo .',
  '',
  'ex:bob a ex:Engineer ;',
  '  foaf:name "Bob" ;',
  '  foaf:knows ex:carol .',
  '',
  'ex:carol a ex:Manager ;',
  '  foaf:name "Carol" ;',
  '  ex:worksOn ex:zenith .',
  '',
  'ex:apollo a ex:Project ;',
  '  ex:title "Apollo" .',
  '',
  'ex:zenith a ex:Project ;',
  '  ex:title "Zenith" .',
]

const PRE = `PREFIX ex:   <http://example.org/>
PREFIX foaf: <http://xmlns.com/foaf/0.1/>
`
const RIM = `SELECT DISTINCT ?named WHERE {
  ?s ?p ?named .
  FILTER(isIRI(?named))
  FILTER NOT EXISTS { ?named ?q ?r }
} ORDER BY ?named`

// hop: how far each node sits from ex:alice, following edges either way.
const NODES = [
  { id:'alice',    t:'ex:alice',    x:40,  y:150, w:84,  hop:0, k:'ind' },
  { id:'Engineer', t:'ex:Engineer', x:150, y:58,  w:104, hop:1, k:'cls' },
  { id:'aName',    t:'"Alice"',     x:14,  y:250, w:74,  hop:1, k:'lit' },
  { id:'bob',      t:'ex:bob',      x:238, y:150, w:70,  hop:1, k:'ind' },
  { id:'apollo',   t:'ex:apollo',   x:150, y:336, w:88,  hop:1, k:'ind' },
  { id:'bName',    t:'"Bob"',       x:232, y:242, w:64,  hop:2, k:'lit' },
  { id:'carol',    t:'ex:carol',    x:402, y:150, w:82,  hop:2, k:'ind' },
  { id:'Project',  t:'ex:Project',  x:300, y:420, w:96,  hop:2, k:'cls' },
  { id:'aTitle',   t:'"Apollo"',    x:118, y:420, w:84,  hop:2, k:'lit' },
  { id:'Manager',  t:'ex:Manager',  x:540, y:58,  w:100, hop:3, k:'cls' },
  { id:'cName',    t:'"Carol"',     x:398, y:242, w:76,  hop:3, k:'lit' },
  { id:'zenith',   t:'ex:zenith',   x:520, y:336, w:88,  hop:3, k:'ind' },
  { id:'zTitle',   t:'"Zenith"',    x:518, y:420, w:84,  hop:4, k:'lit' },
]
const H = 30
const N = (id) => NODES.find(n => n.id === id)
const cx = (n) => n.x + n.w / 2
const cy = (n) => n.y + H / 2

// Every triple in the source, in the order the file writes them.
const EDGES = [
  { a:'alice',  b:'Engineer', l:'a' },
  { a:'alice',  b:'aName',    l:'name' },
  { a:'alice',  b:'bob',      l:'knows' },
  { a:'alice',  b:'apollo',   l:'worksOn' },
  { a:'bob',    b:'Engineer', l:'a' },
  { a:'bob',    b:'bName',    l:'name' },
  { a:'bob',    b:'carol',    l:'knows' },
  { a:'carol',  b:'Manager',  l:'a' },
  { a:'carol',  b:'cName',    l:'name' },
  { a:'carol',  b:'zenith',   l:'worksOn' },
  { a:'apollo', b:'Project',  l:'a' },
  { a:'apollo', b:'aTitle',   l:'title' },
  { a:'zenith', b:'Project',  l:'a' },
  { a:'zenith', b:'zTitle',   l:'title' },
]
function geo (e) {
  const A = N(e.a), B = N(e.b)
  const ax = cx(A), ay = cy(A), bx = cx(B), by = cy(B)
  // leave each box at its edge rather than its centre
  const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1
  const pad = (n, ux, uy) => {
    const hx = n.w / 2 + 4, hy = H / 2 + 4
    const t = Math.min(Math.abs(ux) < 1e-6 ? 1e9 : hx / Math.abs(ux),
                       Math.abs(uy) < 1e-6 ? 1e9 : hy / Math.abs(uy))
    return t
  }
  const ux = dx / len, uy = dy / len
  const t0 = pad(A, ux, uy), t1 = pad(B, ux, uy)
  const x0 = ax + ux * t0, y0 = ay + uy * t0
  const x1 = bx - ux * t1, y1 = by - uy * t1
  return { d:`M${x0.toFixed(1)} ${y0.toFixed(1)} L${x1.toFixed(1)} ${y1.toFixed(1)}`,
           mx:(x0 + x1) / 2, my:(y0 + y1) / 2 - 5 }
}
const GEO = EDGES.map(geo)

// A slice at max_hops = h holds every triple with at least one end in the ball
// (the nodes within h hops) — measured on the bench, and the shape of the two
// unions in the engine's own recursive query.
const inBall = (n, h) => h !== null && n.hop <= h
const inSlice = (e, h) => h === null ? true : (inBall(N(e.a), h) || inBall(N(e.b), h))
// named in the slice, but nothing in the slice says anything about it
const onRim = (n, h) => {
  if (n.k === 'lit') return false
  if (h === null || !EDGES.some((e, i) => e.b === n.id && inSlice(e, h))) return false
  return !EDGES.some(e => e.a === n.id && inSlice(e, h))
}

const STEPS = [
  { file:'carve.src.nt', hops:null, hi:[...Array(18).keys()],
    lead:'One graph, fourteen triples.',
    cap:'Two engineers, a manager, two projects. Five subjects have something said about them; the classes and the literals are only ever pointed at.',
    q:'SELECT (COUNT(*) AS ?triples) WHERE { ?s ?p ?o }',
    expect:{ vars:['triples'], rows:[['14']] } },

  { file:'carve.h1.nt', hops:1, hi:[0,1,2,3],
    lead:'Carve one hop around Alice.',
    cap:'Nine triples, not four. The ball is Alice and her immediate neighbours; the slice is every triple with at least one end inside it — so Bob and Apollo bring everything they say along too.',
    q:'SELECT (COUNT(*) AS ?triples) WHERE { ?s ?p ?o }',
    expect:{ vars:['triples'], rows:[['9']] } },

  { file:'carve.h1.nt', hops:1, hi:[7], rim:true,
    lead:'A slice has a rim.',
    cap:'Three nodes the slice names and then says nothing about. Two are classes the source never describes either. Carol is the different one: the source does describe her, and the hop limit is what stopped it.',
    q:RIM,
    expect:{ vars:['named'], rows:[['http://example.org/Engineer'],['http://example.org/Project'],['http://example.org/carol']] } },

  { file:'carve.h2.nt', hops:2, hi:[9,10,11],
    lead:'Carve two hops.',
    cap:'Thirteen. Carol is expanded now, and Zenith has arrived with a type — because ex:Project was already in the ball, and that triple has one end there.',
    q:'SELECT (COUNT(*) AS ?triples) WHERE { ?s ?p ?o }',
    expect:{ vars:['triples'], rows:[['13']] } },

  { file:'carve.h2.nt', hops:2, hi:[17], rim:true,
    lead:'Now the rim looks clean — and the slice is still short.',
    cap:'Only the three classes are named-and-silent, exactly as in the whole graph. Nothing on the rim says Zenith kept its type and lost its title. Thirteen of fourteen, and you cannot see that from inside.',
    q:RIM,
    expect:{ vars:['named'], rows:[['http://example.org/Engineer'],['http://example.org/Manager'],['http://example.org/Project']] } },

  { file:'carve.src.nt', hops:3,
    lead:'Three hops closes it.',
    cap:'Fourteen of fourteen. A fourth hop adds nothing, because there is nothing left to reach — and that, not the triple count, is what the engine reports on when it warns you the ball stopped early.',
    q:'SELECT (COUNT(*) AS ?triples) WHERE { ?s ?p ?o }',
    expect:{ vars:['triples'], rows:[['14']] } },
]
</script>

<template>
<StepFigure :steps="STEPS" :source="SRC" :prefixes="PRE"
            source-title="PEOPLE.TTL" out-title="WHAT THE SLICE HOLDS"
            view-box="0 0 700 470">
  <template #stage="{ step }">
    <defs>
      <marker id="wcA" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto">
        <path d="M0 0 L8 4 L0 8 z" fill="currentColor"/>
      </marker>
    </defs>

    <g v-for="(e,i) in EDGES" :key="'e'+i" :class="['wc-ed', { cut: !inSlice(e, step.hops) }]">
      <path :d="GEO[i].d" marker-end="url(#wcA)"/>
      <text :x="GEO[i].mx" :y="GEO[i].my">{{ e.l }}</text>
    </g>

    <g v-for="n in NODES" :key="n.id"
       :class="['wc-nd', n.k, { ball: inBall(n, step.hops), out: !inBall(n, step.hops),
                                rim: step.rim && onRim(n, step.hops),
                                seed: n.id === 'alice' }]">
      <rect :x="n.x" :y="n.y" :width="n.w" :height="H" rx="7"/>
      <text :x="cx(n)" :y="n.y + 20">{{ n.t }}</text>
    </g>

    <text class="wc-key" x="8" y="462" style="text-anchor:start">{{ step.hops === null
      ? 'the whole graph'
      : `the ball: nodes within ${step.hops} hop${step.hops > 1 ? 's' : ''} of ex:alice, counted either way along an edge` }}</text>
  </template>
</StepFigure>
</template>

<style scoped>
:deep(.wc-ed){color:var(--pg-accent);transition:color .45s,opacity .45s}
:deep(.wc-ed path){fill:none;stroke:currentColor;stroke-width:1.6}
:deep(.wc-ed text){font-size:9.5px;fill:currentColor}
:deep(.wc-ed.cut){color:var(--pg-rule2);opacity:.55}
:deep(.wc-ed.cut path){stroke-dasharray:3 4}

:deep(.wc-nd rect){fill:var(--pg-bg2);stroke:var(--pg-rule2);stroke-width:1.4;transition:stroke .45s,opacity .45s}
:deep(.wc-nd text){font-size:11.5px;fill:var(--pg-fg);transition:fill .45s}
:deep(.wc-nd.cls rect){stroke:var(--pg-t-class)}
:deep(.wc-nd.cls text){fill:var(--pg-t-class)}
:deep(.wc-nd.lit rect){stroke:var(--pg-t-lit)}
:deep(.wc-nd.lit text){fill:var(--pg-t-lit)}
:deep(.wc-nd.out rect){opacity:.4;stroke-dasharray:3 3}
:deep(.wc-nd.out text){opacity:.45}
:deep(.wc-nd.seed rect){stroke:var(--pg-accent);stroke-width:2.4}
:deep(.wc-nd.rim rect){fill:var(--pg-t-shape-bg);stroke:var(--pg-t-shape);stroke-width:2.2;stroke-dasharray:none;opacity:1}
:deep(.wc-nd.rim text){opacity:1;fill:var(--pg-t-shape)}
:deep(.wc-key){font-size:9.5px;fill:var(--pg-dim)}
</style>
