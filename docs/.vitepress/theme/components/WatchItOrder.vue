<script setup>
// The order is not a recommendation. Validate before you reason and the door
// refuses, by policy, with the cure — because the answer it would otherwise
// give is a confident "nothing to check" over a graph where the thing to
// check has not been written yet.
import StepFigure from './StepFigure.vue'

const PRE = `PREFIX ex: <http://example.org/>
PREFIX foaf: <http://xmlns.com/foaf/0.1/>
`

const STAGES = [
  { id:'import', t:'import',      sub:'→ ingested',     x:20  },
  { id:'mat',    t:'materialize', sub:'→ materialized', x:205 },
  { id:'val',    t:'validate',    sub:'→ validated',    x:390 },
  { id:'ckpt',   t:'checkpoint',  sub:'→ frozen',       x:575 },
]
const SW = 165, SY = 26, SH = 58

const STEPS = [
  { file:'dr.r0.nt', done:['import'], at:'import', focus:0,
    lead:'Four triples, as loaded.',
    cap:'The graph is ingested. The shape we are about to run targets ex:Project, and the word Project does not appear in this file as a type.',
    q:'SELECT (COUNT(*) AS ?triples) WHERE { ?s ?p ?o }',
    expect:{ vars:['triples'], rows:[['4']] } },

  { file:'dr.r0.nt', done:['import'], at:'val', focus:0, refused:true,
    lead:'Try to validate now.',
    cap:'The door refuses. Not a fault and not a verdict — a policy refusal naming the state it needed, the state it found, and the order that fixes it.',
    q:'SELECT (COUNT(DISTINCT ?s) AS ?focusNodes) WHERE { ?s a ex:Project }',
    expect:{ vars:['focusNodes'], rows:[['0']] } },

  { file:'dr.r0.nt', done:['import'], at:'val', focus:0, refused:true,
    lead:'And this is why it refuses.',
    cap:'Nothing is an ex:Project yet, so a shape targeting that class selects nothing, finds nothing, and conforms. A pass, truthfully reported, over a question nobody asked yet.',
    q:'SELECT ?s WHERE { ?s a ex:Project . ?s a foaf:Person } ORDER BY ?s',
    expect:{ vars:['s'], rows:[] } },

  { file:'dr.r1.nt', done:['import','mat'], at:'mat', focus:2,
    lead:'Reason first. Four more triples.',
    cap:'The same four lines, materialized under the rdfs profile. Nothing was added to the file; what follows from the file was written down.',
    q:'SELECT (COUNT(*) AS ?triples) WHERE { ?s ?p ?o }',
    expect:{ vars:['triples'], rows:[['8']] } },

  { file:'dr.r1.nt', done:['import','mat'], at:'val', focus:2,
    lead:'Now the shape has work to do.',
    cap:'Two nodes are ex:Project. The shape that selected nothing a moment ago selects both — and the graph it is reading is the same graph, read after its consequences were made explicit.',
    q:'SELECT (COUNT(DISTINCT ?s) AS ?focusNodes) WHERE { ?s a ex:Project }',
    expect:{ vars:['focusNodes'], rows:[['2']] } },

  { file:'dr.r1.nt', done:['import','mat','val'], at:'val', focus:2, hit:true,
    lead:'And one of them fails.',
    cap:'apollo is a Project and a Person at once. The violation was always implied by the four lines; it became findable only once something wrote the implication down.',
    q:'SELECT ?s WHERE { ?s a ex:Project . ?s a foaf:Person } ORDER BY ?s',
    expect:{ vars:['s'], rows:[['http://example.org/apollo']] } },
]
</script>

<template>
<StepFigure :steps="STEPS" :prefixes="PRE" viewBox="0 0 760 250"
            out-title="ASKED OF THE FILE NAMED BELOW">
  <template #stage="{ step }">
    <!-- the lifecycle, with the stage being attempted marked -->
    <g v-for="(s, i) in STAGES" :key="s.id">
      <line v-if="i > 0" :x1="STAGES[i-1].x + SW" :y1="SY + SH/2"
            :x2="s.x - 4" :y2="SY + SH/2" class="wo-link"/>
      <rect :x="s.x" :y="SY" :width="SW" :height="SH" rx="9"
            :class="['wo-box', { done: step.done.includes(s.id),
                                 at: step.at === s.id && !step.done.includes(s.id),
                                 no: step.at === s.id && step.refused,
                                 side: step.aside && s.id === 'val',
                                 barred: step.aside && s.id === 'ckpt' }]"/>
      <text :x="s.x + SW/2" :y="SY + 26" class="wo-t">{{ s.t }}</text>
      <text :x="s.x + SW/2" :y="SY + 44" class="wo-s">{{ s.sub }}</text>
    </g>

    <!-- what a shape targeting ex:Project can actually select -->
    <rect x="20" y="106" width="720" height="58" rx="9" class="wo-fbg"/>
    <text x="36" y="128" class="wo-fk" style="text-anchor:start">FOCUS NODES A SHAPE ON ex:Project WOULD SELECT</text>
    <text x="36" y="156" :class="['wo-fn', { ok: step.focus > 0 }]" style="text-anchor:start">{{ step.focus }}</text>
    <text x="80" y="156" class="wo-fd" style="text-anchor:start">{{ step.focus === 0 ? 'nothing to check — and a shape would conform over it' : 'ex:apollo · ex:zenith' }}</text>

    <!-- the verdict slot: refused, withheld, or a violation -->
    <g v-if="step.refused">
      <rect x="20" y="176" width="720" height="60" rx="9" class="wo-rbg"/>
      <text x="36" y="197" class="wo-rk" style="text-anchor:start">REFUSED · policy · lifecycle ordering</text>
      <text x="36" y="215" class="wo-rt" style="text-anchor:start">needs [materialized, validated] — found 'ingested'</text>
      <text x="36" y="231" class="wo-rc" style="text-anchor:start">cure: import → materialize → validate → checkpoint</text>
    </g>
    <g v-else-if="step.hit">
      <rect x="20" y="176" width="720" height="60" rx="9" class="wo-vbg"/>
      <text x="36" y="200" class="wo-vk" style="text-anchor:start">sh:Violation · NotConstraintComponent</text>
      <text x="36" y="222" class="wo-vt" style="text-anchor:start">focusNode ex:apollo — a Project must not also be a Person</text>
    </g>
    <g v-else>
      <rect x="20" y="176" width="720" height="60" rx="9" class="wo-nbg"/>
      <text x="36" y="211" class="wo-nt" style="text-anchor:start">no verdict — validate has not been asked for yet</text>
    </g>

  </template>
</StepFigure>
</template>

<style scoped>
:deep(.wo-link){stroke:var(--pg-rule2);stroke-width:1.5}
:deep(.wo-box){fill:var(--pg-bg2);stroke:var(--pg-rule2);stroke-width:1.2;transition:all .3s}
:deep(.wo-box.done){fill:var(--pg-card);stroke:var(--pg-shipped);stroke-width:1.6}
:deep(.wo-box.at){stroke:var(--pg-accent);stroke-width:2}
:deep(.wo-box.no){stroke:var(--pg-err);stroke-width:2;fill:rgba(177,58,58,.07)}
:deep(.wo-box.side){stroke:var(--pg-gated);stroke-width:2;stroke-dasharray:5 3;fill:var(--pg-card)}
:deep(.wo-box.barred){stroke:var(--pg-err);stroke-width:1.6;fill:none;opacity:.75}
:deep(.wo-t){font:650 14px var(--vp-font-family-mono);fill:var(--pg-fg)}
:deep(.wo-s){font:400 10.5px var(--vp-font-family-mono);fill:var(--pg-dim)}

:deep(.wo-rbg){fill:rgba(177,58,58,.07);stroke:var(--pg-err);stroke-width:1.4}
:deep(.wo-rk){font:650 11px var(--vp-font-family-base);letter-spacing:.06em;fill:var(--pg-err)}
:deep(.wo-rt){font:400 11.5px var(--vp-font-family-mono);fill:var(--pg-body)}
:deep(.wo-rc){font:400 11.5px var(--vp-font-family-mono);fill:var(--pg-label)}

:deep(.wo-fbg){fill:var(--pg-card);stroke:var(--pg-rule2);stroke-width:1}
:deep(.wo-fk){font:650 9.5px var(--vp-font-family-base);letter-spacing:.1em;
  text-transform:uppercase;fill:var(--pg-dim)}
:deep(.wo-fn){font:700 26px var(--vp-font-family-mono);fill:var(--pg-dim);transition:fill .3s}
:deep(.wo-fn.ok){fill:var(--pg-accent)}
:deep(.wo-fd){font:400 12px var(--vp-font-family-mono);fill:var(--pg-label)}

:deep(.wo-nbg){fill:none;stroke:var(--pg-rule2);stroke-width:1;stroke-dasharray:4 4}
:deep(.wo-nt){font:400 12px var(--vp-font-family-mono);fill:var(--pg-dim)}
:deep(.wo-vbg){fill:var(--pg-t-shape-bg);stroke:var(--pg-t-shape);stroke-width:1.4}
:deep(.wo-vk){font:650 11.5px var(--vp-font-family-mono);fill:var(--pg-t-shape);letter-spacing:.02em}
:deep(.wo-vt){font:400 12px var(--vp-font-family-mono);fill:var(--pg-body)}
</style>
