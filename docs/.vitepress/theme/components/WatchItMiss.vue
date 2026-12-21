<script setup>
// Four queries over one file. One is spelled right. Three are not, and all
// three come back the same way the empty truth comes back: no rows, no error,
// no delay. The last step is the only question that can tell them apart.
import StepFigure from './StepFigure.vue'

const SRC = [
  'ex:Engineer rdfs:subClassOf foaf:Person .',
  '',
  'ex:alice a ex:Engineer ;',
  '  ex:worksOn ex:apollo .',
  '',
  'ex:bob a ex:Engineer ;',
  '  ex:worksOn ex:zenith .',
  '',
  'ex:carol a foaf:Person ;',
  '  ex:worksOn ex:apollo .',
]

const PRE = `PREFIX ex:   <http://example.org/>
PREFIX foaf: <http://xmlns.com/foaf/0.1/>
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
`

// the terms this graph actually holds, in each position
const RACKS = {
  pred: { label:'PREDICATES THIS GRAPH HOLDS', items:[
    { id:'sub',  t:'rdfs:subClassOf', x:40,  w:168 },
    { id:'type', t:'rdf:type',        x:244, w:112 },
    { id:'work', t:'ex:worksOn',      x:392, w:130 },
  ]},
  class: { label:'CLASSES THIS GRAPH HOLDS', items:[
    { id:'eng',  t:'ex:Engineer',     x:120, w:132 },
    { id:'per',  t:'foaf:Person',     x:300, w:136 },
  ]},
}
const RY = 196, H = 32, QY = 70
const cx = (n) => n.x + n.w / 2

const iri = (s) => 'http://example.org/' + s
const STEPS = [
  { file:'targets.r0.nt', rack:'pred', hi:[0,2,3,5,6,8,9],
    lead:'One file, seven triples.',
    cap:'Three people, each working on something. Three distinct predicates in the whole graph, and that is the complete vocabulary it has.',
    q:'SELECT (COUNT(*) AS ?triples) WHERE { ?s ?p ?o }',
    expect:{ vars:['triples'], rows:[['7']] } },

  { file:'targets.r0.nt', rack:'pred', term:'ex:worksOn', hit:'work', hi:[3,6,9],
    lead:'Spelled correctly.',
    cap:'The term is found, the pattern matches three triples, three rows come back. Nothing surprising — this is the step you have a mental model for.',
    q:'SELECT ?who WHERE { ?who ex:worksOn ?p } ORDER BY ?who',
    expect:{ vars:['who'], rows:[[iri('alice')],[iri('bob')],[iri('carol')]] } },

  { file:'targets.r0.nt', rack:'pred', term:'ex:workson', hit:null, hi:[],
    lead:'One letter wrong.',
    cap:'A lowercase s. No such term exists in this graph, so the pattern matches nothing — and that is reported as an answer. No error. No warning. No hint that a human made a mistake.',
    q:'SELECT ?who WHERE { ?who ex:workson ?p } ORDER BY ?who',
    expect:{ vars:['who'], rows:[] } },

  { file:'targets.r0.nt', rack:'pred', term:'foaf:worksOn', hit:null, hi:[],
    lead:'Spelled right, from the wrong vocabulary.',
    cap:'worksOn is perfect. foaf: is not where it lives. An IRI is the whole name, so this is a different term entirely — as different as a misspelling, and much harder to see.',
    q:'SELECT ?who WHERE { ?who foaf:worksOn ?p } ORDER BY ?who',
    expect:{ vars:['who'], rows:[] } },

  { file:'targets.r0.nt', rack:'class', term:'ex:Engneer', hit:null, hi:[],
    lead:'And a class that was never defined.',
    cap:'Same mechanism in the object position. ex:Engneer is a perfectly legal IRI about which this graph has nothing to say, so asking for its members is a perfectly legal question with an empty answer.',
    q:'SELECT ?x WHERE { ?x a ex:Engneer } ORDER BY ?x',
    expect:{ vars:['x'], rows:[] } },

  { file:'targets.r0.nt', rack:'pred', all:true, hi:[],
    lead:'The one question that can tell them apart.',
    cap:'Stop asking whether a term matches and ask what terms exist. The graph answers immediately and completely — it was never withholding this. It just will not volunteer it in response to a question about something else.',
    q:'SELECT DISTINCT ?p WHERE { ?s ?p ?o } ORDER BY ?p',
    expect:{ vars:['p'], rows:[
      [iri('worksOn')],
      ['http://www.w3.org/1999/02/22-rdf-syntax-ns#type'],
      ['http://www.w3.org/2000/01/rdf-schema#subClassOf'],
    ] } },
]
const rackOf = (step) => RACKS[step.rack]
</script>

<template>
<StepFigure :steps="STEPS" :source="SRC" :prefixes="PRE"
            source-title="TARGETS.R0.TTL" out-title="WHAT COMES BACK"
            view-box="0 0 580 300">
  <template #stage="{ step }">
    <defs>
      <marker id="wmA" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto">
        <path d="M0 0 L8 4 L0 8 z" fill="currentColor"/>
      </marker>
    </defs>

    <text class="wm-h" x="40" y="162" style="text-anchor:start">{{ rackOf(step).label }}</text>

    <g v-for="n in rackOf(step).items" :key="n.id"
       :class="['wm-nd', { hit: step.hit === n.id, all: step.all }]">
      <rect :x="n.x" :y="RY" :width="n.w" :height="H" rx="7"/>
      <text :x="cx(n)" :y="RY + 21">{{ n.t }}</text>
    </g>

    <template v-if="step.term">
      <g class="wm-q" :class="{ miss: !step.hit }">
        <rect x="190" :y="QY" width="200" height="34" rx="8"/>
        <text x="290" :y="QY + 22">{{ step.term }}</text>
      </g>
      <g v-if="step.hit" class="wm-ln hit">
        <path :d="`M290 ${QY + 34} L290 150 L${cx(rackOf(step).items.find(i => i.id === step.hit))} 150 L${cx(rackOf(step).items.find(i => i.id === step.hit))} ${RY - 4}`"
              marker-end="url(#wmA)"/>
        <text x="290" y="144" style="text-anchor:start">found</text>
      </g>
      <g v-else class="wm-ln miss">
        <path :d="`M290 ${QY + 34} L290 ${RY - 26}`"/>
        <text x="290" :y="RY - 10">✗ no such term in this graph</text>
      </g>
    </template>

    <text class="wm-key" x="40" y="292" style="text-anchor:start">{{ step.term && !step.hit
      ? 'the lookup succeeded. it found nothing. not the same thing — and they look identical.'
      : 'a term is matched by its whole IRI, never by how it looks' }}</text>
  </template>
</StepFigure>
</template>

<style scoped>
:deep(.wm-h){font-size:9.5px;fill:var(--pg-label);letter-spacing:.08em}
:deep(.wm-nd rect){fill:var(--pg-bg2);stroke:var(--pg-rule2);stroke-width:1.4;transition:stroke .4s,fill .4s}
:deep(.wm-nd text){font-size:11.5px;fill:var(--pg-dim);transition:fill .4s}
:deep(.wm-nd.hit rect),:deep(.wm-nd.all rect){fill:var(--pg-wash);stroke:var(--pg-shipped);stroke-width:2.2}
:deep(.wm-nd.hit text),:deep(.wm-nd.all text){fill:var(--pg-fg)}

:deep(.wm-q rect){fill:none;stroke:var(--pg-accent);stroke-width:2}
:deep(.wm-q text){font-size:13px;fill:var(--pg-accent);font-weight:600}
:deep(.wm-q.miss rect){stroke:var(--pg-err)}
:deep(.wm-q.miss text){fill:var(--pg-err)}

:deep(.wm-ln path){fill:none;stroke-width:1.8}
:deep(.wm-ln.hit){color:var(--pg-shipped)}
:deep(.wm-ln.hit path){stroke:var(--pg-shipped)}
:deep(.wm-ln.hit text){font-size:9.5px;fill:var(--pg-shipped)}
:deep(.wm-ln.miss path){stroke:var(--pg-err);stroke-dasharray:4 4}
:deep(.wm-ln.miss text){font-size:10px;fill:var(--pg-err)}
:deep(.wm-key){font-size:9.5px;fill:var(--pg-dim)}
</style>
