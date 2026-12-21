<script setup>
// Ten triples, three rounds, six steps. Every step names a published file and a
// query; the browser re-asks that query against that file and says whether the
// answer matches the one stated here.
import StepFigure from './StepFigure.vue'

const SRC = [
  'ex:Engineer rdfs:subClassOf foaf:Person .',
  'foaf:Person rdfs:subClassOf foaf:Agent .',
  'ex:worksOn rdfs:domain foaf:Person .',
  'ex:worksOn rdfs:range ex:Project .',
  'ex:staffedBy owl:inverseOf ex:worksOn .',
  '',
  'ex:alice a ex:Engineer ;',
  '  foaf:name "Alice" ;',
  '  ex:worksOn ex:apollo .',
  '',
  'ex:bob foaf:name "Bob" ;',
  '  ex:worksOn ex:apollo .',
]

const PRE = `PREFIX ex:   <http://example.org/>
PREFIX foaf: <http://xmlns.com/foaf/0.1/>
`
const STEPS = [
  { file:'tiny.r0.nt', hi:[0,1,2,3,4,6,7,8,10,11], round:0,
    lead:'A file.', cap:'Ten triples, exactly as written. Five say what the vocabulary means; five are about Alice, Bob and a project.',
    q:'SELECT (COUNT(*) AS ?triples) WHERE { ?s ?p ?o }',
    expect:{ vars:['triples'], rows:[['10']] } },
  { file:'tiny.r0.nt', hi:[0], round:0,
    lead:'An axiom that has not acted yet.', cap:'ex:Engineer is a subclass of foaf:Person, and it is right there in the file. Ask for people anyway and the graph has none.',
    q:'SELECT ?who WHERE { ?who a foaf:Person } ORDER BY ?who',
    expect:{ vars:['who'], rows:[] } },
  { file:'tiny.r0.nt', hi:[10,11], round:0,
    lead:'And Bob was never declared anything.', cap:'No rdf:type for Bob anywhere in the file. He has a name and he works on a project, and that is all anyone said about him.',
    q:'SELECT ?type WHERE { ex:bob a ?type }',
    expect:{ vars:['type'], rows:[] } },
  { file:'tiny.r1.nt', hi:[0,2,3,4], round:1,
    lead:'One round.', cap:'Six new triples. Alice is a Person because she is an Engineer. Bob is a Person because ex:worksOn says its subjects are — nobody had to type him. The project is typed by the same rule from the other end.',
    q:'SELECT ?who WHERE { ?who a foaf:Person } ORDER BY ?who',
    expect:{ vars:['who'], rows:[['http://example.org/alice'],['http://example.org/bob']] } },
  { file:'tiny.r2.nt', hi:[1], round:2,
    lead:'A second round, on the first round’s output.', cap:'foaf:Person is a subclass of foaf:Agent, and there were no Persons until round one made two. This round could not have run first.',
    q:'SELECT ?who WHERE { ?who a foaf:Agent } ORDER BY ?who',
    expect:{ vars:['who'], rows:[['http://example.org/alice'],['http://example.org/bob']] } },
  { file:'tiny.r2.nt', hi:[], round:2, settled:true,
    lead:'A third round changes nothing.', cap:'Every rule fired against all eighteen triples and produced none. That is the fixpoint — not a number anybody chose, but the point where asking again stops changing the answer.',
    q:'SELECT (COUNT(*) AS ?triples) WHERE { ?s ?p ?o }',
    expect:{ vars:['triples'], rows:[['18']] } },
]

// stage geometry
const CLS = [
  { id:'Engineer', t:'ex:Engineer', x:20,  w:106 },
  { id:'Person',   t:'foaf:Person', x:206, w:108 },
  { id:'Agent',    t:'foaf:Agent',  x:404, w:100 },
  { id:'Project',  t:'ex:Project',  x:614, w:100 },
]
const IND = [
  { id:'alice',  t:'ex:alice',  x:26,  w:88 },
  { id:'bob',    t:'ex:bob',    x:228, w:74 },
  { id:'apollo', t:'ex:apollo', x:600, w:96 },
]
const CY = 120, IY = 250, H = 32
const cx = (n) => n.x + n.w / 2
const byId = (a, id) => a.find(n => n.id === id)
// from, to, label, the round it appears in
const EDGES = [
  { a:'Engineer', b:'Person',  k:'cls', l:'subClassOf', r:0 },
  { a:'Person',   b:'Agent',   k:'cls', l:'subClassOf', r:0 },
  { a:'Engineer', b:'Agent',   k:'arc', l:'subClassOf', r:1 },
  { a:'alice',    b:'Engineer',k:'typ', l:'a',          r:0 },
  { a:'alice',    b:'Person',  k:'typ', l:'a',          r:1 },
  { a:'bob',      b:'Person',  k:'typ', l:'a',          r:1 },
  { a:'apollo',   b:'Project', k:'typ', l:'a',          r:1 },
  { a:'alice',    b:'Agent',   k:'typ', l:'a',          r:2 },
  { a:'bob',      b:'Agent',   k:'typ', l:'a',          r:2 },
  { a:'bob',      b:'apollo',  k:'ind', l:'worksOn',    r:0 },
]
function path (e) {
  if (e.k === 'cls') { const A=byId(CLS,e.a), B=byId(CLS,e.b); return `M${A.x+A.w} ${CY+H/2} L${B.x} ${CY+H/2}` }
  if (e.k === 'arc') { const A=byId(CLS,e.a), B=byId(CLS,e.b); return `M${cx(A)} ${CY} C${cx(A)} ${CY-62} ${cx(B)} ${CY-62} ${cx(B)} ${CY}` }
  if (e.k === 'ind') { const A=byId(IND,e.a), B=byId(IND,e.b); return `M${A.x+A.w} ${IY+H/2} L${B.x} ${IY+H/2}` }
  const A=byId(IND,e.a), B=byId(CLS,e.b); return `M${cx(A)} ${IY} L${cx(B)} ${CY+H}`
}
const mid = (e) => {
  if (e.k === 'cls') { const A=byId(CLS,e.a), B=byId(CLS,e.b); return { x:(A.x+A.w+B.x)/2, y:CY+H/2-7 } }
  if (e.k === 'arc') { const A=byId(CLS,e.a), B=byId(CLS,e.b); return { x:(cx(A)+cx(B))/2, y:CY-50 } }
  if (e.k === 'ind') { const A=byId(IND,e.a), B=byId(IND,e.b); return { x:(A.x+A.w+B.x)/2, y:IY+H/2-7 } }
  const A=byId(IND,e.a), B=byId(CLS,e.b); return { x:(cx(A)+cx(B))/2 - 10, y:(IY+CY+H)/2 }
}
const shown = (e, step) => e.r <= step.round
</script>

<template>
<StepFigure :steps="STEPS" :source="SRC" :prefixes="PRE"
            source-title="TINY.TTL" view-box="0 0 760 310">
  <template #stage="{ step }">
    <defs>
      <marker id="wrA" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto">
        <path d="M0 0 L8 4 L0 8 z" fill="currentColor"/>
      </marker>
    </defs>
    <g v-for="(e,i) in EDGES" :key="i"
       :class="['wr-ed', e.k, { on: shown(e, step),
                                fresh: e.r === step.round && e.r > 0 && !step.settled,
                                drv: e.r > 0 }]">
      <path :d="path(e)" marker-end="url(#wrA)"/>
      <text :x="mid(e).x" :y="mid(e).y">{{ e.l }}</text>
    </g>
    <g v-for="n in CLS" :key="n.id" class="wr-nd cls">
      <rect :x="n.x" :y="CY" :width="n.w" :height="H" rx="7"/>
      <text :x="cx(n)" :y="CY + 21">{{ n.t }}</text>
    </g>
    <g v-for="n in IND" :key="n.id" class="wr-nd ind">
      <rect :x="n.x" :y="IY" :width="n.w" :height="H" rx="7"/>
      <text :x="cx(n)" :y="IY + 21">{{ n.t }}</text>
    </g>
    <text class="wr-omit" x="20" y="302" style="text-anchor:start">{{ step.round >= 1
      ? 'ex:alice ex:worksOn ex:apollo and 2 inverse edges are in the graph, not drawn'
      : 'ex:alice ex:worksOn ex:apollo is in the graph, not drawn' }}</text>
  </template>
</StepFigure>
</template>

<style scoped>
:deep(.wr-nd rect){fill:var(--pg-bg2);stroke:var(--pg-rule2);stroke-width:1.4}
:deep(.wr-nd text){font-size:12px;fill:var(--pg-fg)}
:deep(.wr-nd.cls rect){stroke:var(--pg-t-class)}
:deep(.wr-nd.cls text){fill:var(--pg-t-class)}
:deep(.wr-ed){color:var(--pg-rule2);opacity:0;transition:opacity .5s}
:deep(.wr-ed.on){opacity:1;color:var(--pg-dim)}
:deep(.wr-ed path){fill:none;stroke:currentColor;stroke-width:1.5}
:deep(.wr-ed text){font-size:9.5px;fill:currentColor}
:deep(.wr-ed.on.drv){color:var(--pg-accent)}
:deep(.wr-ed.on.drv path){stroke-dasharray:5 3}
:deep(.wr-ed.on.fresh){color:var(--pg-accent)}
:deep(.wr-ed.on.fresh path){stroke-width:2.2}
:deep(.wr-omit){font-size:9.5px;fill:var(--pg-dim)}
@media (prefers-reduced-motion:reduce){:deep(.wr-ed){transition:none}}
</style>
