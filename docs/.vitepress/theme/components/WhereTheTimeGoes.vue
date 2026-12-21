<script setup>
// The same 70 triples, imported twice, byte for byte. The second import is 47
// times faster, and every millisecond of the difference is in one phase:
// giving terms their integer names. Measured, both bars on one linear scale.
import StepFigure from './StepFigure.vue'

const COLD = { dict: 57.326, parse: 0.142, insert: 1.303, total: 58.832, db: 72, shm: 0 }
const WARM = { dict:  0.088, parse: 0.072, insert: 1.078, total:  1.250, db:  0, shm: 72 }

const X0 = 96, X1 = 630, MAX = 70
const W = ms => Math.max((ms / MAX) * (X1 - X0), 0)
const SEG = [
  { k:'dict',   t:'dictionary', c:'d' },
  { k:'parse',  t:'parse',      c:'p' },
  { k:'insert', t:'insert',     c:'i' },
]
const segs = r => { let x = X0; return SEG.map(s => { const w = W(r[s.k]); const o = x; x += w; return { ...s, x:o, w, ms:r[s.k] } }) }

const STEPS = [
  { file:'perf.nt', show:['cold'], ring:'cold', pct:null,
    lead:'Seventy triples, every term brand new.',
    cap:'A chain of seventy links, imported into an empty graph on an engine that has never seen any of these names before. Fifty-nine milliseconds, start to finish.',
    q:'SELECT (COUNT(*) AS ?triples) WHERE { ?s ?p ?o }',
    panel:['58.8 ms', 'one import · 70 triples · nothing cached'],
    expect:{ vars:['triples'], rows:[['70']] } },

  { file:'perf.nt', show:['cold'], ring:'dict', pct:'97%',
    lead:'Nearly all of it went into one phase.',
    cap:'Not parsing — that took a seventh of a millisecond. Not writing rows. Naming: turning each distinct RDF term into the integer the storage actually holds.',
    q:'SELECT (COUNT(DISTINCT ?n) AS ?nodes) WHERE { { ?n ?p ?o } UNION { ?s ?p ?n } }',
    panel:['57.3 ms', 'dictionary — 97% of the whole import'],
    expect:{ vars:['nodes'], rows:[['71']] } },

  { file:'perf.nt', show:['cold'], ring:'dict', pct:'97%', counters:'cold',
    lead:'Seventy-two names, seventy-two round trips.',
    cap:'Seventy-one nodes and one predicate. The engine went to the database once for each, and found nothing in shared memory to reuse. That number below is not a coincidence — it is the count of distinct terms in the file, and the figure asks your own browser to confirm it.',
    q:'SELECT (COUNT(DISTINCT ?t) AS ?terms) WHERE { { ?t ?p ?o } UNION { ?s ?t ?o } UNION { ?s ?p ?t } }',
    panel:['72 terms', 'distinct across subjects, predicates and objects'],
    expect:{ vars:['terms'], rows:[['72']] } },

  { file:'perf.nt', show:['cold','warm'], ring:'warm',
    lead:'Now the same bytes again, into a second graph.',
    cap:'Same file, same parser, same digest reported back — 50cd4ffd… both times. Nothing about the input changed. One and a quarter milliseconds.',
    q:'SELECT (COUNT(DISTINCT ?p) AS ?predicates) WHERE { ?s ?p ?o }',
    panel:['1.25 ms', 'identical input · identical source digest'],
    expect:{ vars:['predicates'], rows:[['1']] } },

  { file:'perf.nt', show:['cold','warm'], ring:'both',
    lead:'Forty-seven times faster, for doing the same work.',
    cap:'Both bars are on one linear scale, and the second one is the sliver. This is the shape of the whole storage design in a single picture: the expensive thing happens once per term, not once per use.',
    q:'SELECT (COUNT(*) AS ?triples) WHERE { ?s ?p ?o }',
    panel:['58.8 → 1.25 ms', '47× · and the data was identical'],
    expect:{ vars:['triples'], rows:[['70']] } },

  { file:'perf.nt', show:['cold','warm'], ring:'warm', counters:'warm',
    lead:'Because the naming had already happened.',
    cap:'Zero trips to the database. Seventy-two hits in shared memory — one for each term, served without leaving the process. The dictionary phase fell from 57.3 ms to 0.088 ms, and writing the rows became most of the remaining work.',
    q:'SELECT (COUNT(DISTINCT ?t) AS ?terms) WHERE { { ?t ?p ?o } UNION { ?s ?t ?o } UNION { ?s ?p ?t } }',
    panel:['0.088 ms', 'dictionary — 651× less than the first time'],
    expect:{ vars:['terms'], rows:[['72']] } },
]
</script>

<template>
<StepFigure :steps="STEPS" :prefixes="''" viewBox="0 0 760 258"
            out-title="WHAT THE IMPORTED FILE HOLDS">
  <template #stage="{ step }">
    <text :x="X0" y="26" class="wt-k" style="text-anchor:start">MILLISECONDS — ONE LINEAR SCALE, BOTH BARS</text>
    <g v-for="m in [0, 15, 30, 45, 60]" :key="m">
      <line :x1="X0 + W(m)" y1="34" :x2="X0 + W(m)" y2="122" class="wt-grid"/>
      <text :x="X0 + W(m)" y="140" class="wt-gl">{{ m }}</text>
    </g>

    <!-- cold -->
    <text x="84" y="59" class="wt-bl" style="text-anchor:end">cold</text>
    <rect v-for="s in segs(COLD)" :key="s.k" :x="s.x" y="42" :width="s.w" height="24" rx="2"
          :class="['wt-s', s.c, { dim: step.ring !== 'cold' && step.ring !== 'both' && step.ring !== s.k }]"/>
    <rect :x="X0" y="42" :width="W(COLD.total)" height="24" rx="2"
          :class="['wt-ring', { on: step.ring === 'cold' || step.ring === 'both' }]"/>
    <rect :x="X0" y="42" :width="W(COLD.dict)" height="24" rx="2"
          :class="['wt-ring', { on: step.ring === 'dict' }]"/>
    <text :x="X0 + W(COLD.total) + 12" y="59" class="wt-tot" style="text-anchor:start">58.8 ms</text>
    <text v-if="step.pct" :x="X0 + W(COLD.dict) / 2" y="59" class="wt-pct">{{ step.pct }} dictionary</text>

    <!-- warm -->
    <g v-if="step.show.includes('warm')">
      <text x="84" y="103" class="wt-bl" style="text-anchor:end">warm</text>
      <rect v-for="s in segs(WARM)" :key="s.k" :x="s.x" y="86" :width="s.w" height="24" rx="2"
            :class="['wt-s', s.c]"/>
      <rect :x="X0" y="86" :width="Math.max(W(WARM.total), 3)" height="24" rx="2"
            :class="['wt-ring', { on: step.ring === 'warm' || step.ring === 'both' }]"/>
      <text :x="X0 + W(WARM.total) + 10" y="103" class="wt-tot" style="text-anchor:start">1.25 ms</text>
    </g>

    <!-- legend -->
    <g v-for="(s, i) in SEG" :key="'l' + s.k">
      <rect :x="X0 + i * 112" y="152" width="9" height="9" rx="2" :class="['wt-s', s.c]"/>
      <text :x="X0 + i * 112 + 15" y="161" class="wt-ll" style="text-anchor:start">{{ s.t }}</text>
    </g>

    <!-- the number this step is about -->
    <rect x="20" y="176" width="470" height="62" rx="9" class="wt-pbg"/>
    <text x="38" y="208" class="wt-pv" style="text-anchor:start">{{ step.panel[0] }}</text>
    <text x="38" y="228" class="wt-pn" style="text-anchor:start">{{ step.panel[1] }}</text>

    <rect x="506" y="176" width="234" height="62" rx="9" :class="['wt-cbg', { on: step.counters }]"/>
    <template v-if="step.counters">
      <text x="522" y="198" class="wt-ck" style="text-anchor:start">database round trips</text>
      <text x="724" y="198" :class="['wt-cv', { zero: !(step.counters === 'cold' ? COLD.db : WARM.db) }]"
            style="text-anchor:end">{{ step.counters === 'cold' ? COLD.db : WARM.db }}</text>
      <text x="522" y="222" class="wt-ck" style="text-anchor:start">shared-memory hits</text>
      <text x="724" y="222" :class="['wt-cv', { zero: !(step.counters === 'cold' ? COLD.shm : WARM.shm) }]"
            style="text-anchor:end">{{ step.counters === 'cold' ? COLD.shm : WARM.shm }}</text>
    </template>
    <text v-else x="623" y="212" class="wt-cn">the counters, two steps on</text>
  </template>
</StepFigure>
</template>

<style scoped>
:deep(.wt-k){font:650 9.5px var(--vp-font-family-base);letter-spacing:.1em;fill:var(--pg-dim)}
:deep(.wt-grid){stroke:var(--pg-rule2);stroke-width:1;stroke-dasharray:2 3}
:deep(.wt-gl){font:400 9px var(--vp-font-family-mono);fill:var(--pg-dim);text-anchor:middle}
:deep(.wt-bl){font:650 11px var(--vp-font-family-mono);fill:var(--pg-label)}
:deep(.wt-s){transition:opacity .3s}
:deep(.wt-s.d){fill:var(--pg-accent)}
:deep(.wt-s.p){fill:var(--pg-label)}
:deep(.wt-s.i){fill:var(--pg-shipped)}
:deep(.wt-s.dim){opacity:.45}
:deep(.wt-ring){fill:none;stroke:var(--pg-fg);stroke-width:0;transition:stroke-width .3s}
:deep(.wt-ring.on){stroke-width:2}
:deep(.wt-tot){font:650 12px var(--vp-font-family-mono);fill:var(--pg-fg)}
:deep(.wt-pct){font:700 12px var(--vp-font-family-mono);fill:var(--pg-bg2);text-anchor:middle}
:deep(.wt-ll){font:400 10px var(--vp-font-family-mono);fill:var(--pg-label)}

:deep(.wt-pbg){fill:var(--pg-card);stroke:var(--pg-rule2);stroke-width:1}
:deep(.wt-pv){font:700 24px var(--vp-font-family-mono);fill:var(--pg-accent)}
:deep(.wt-pn){font:400 11.5px var(--vp-font-family-mono);fill:var(--pg-label)}
:deep(.wt-cbg){fill:none;stroke:var(--pg-rule2);stroke-width:1;stroke-dasharray:4 4;transition:all .3s}
:deep(.wt-cbg.on){fill:var(--pg-card);stroke-dasharray:none}
:deep(.wt-ck){font:400 10.5px var(--vp-font-family-mono);fill:var(--pg-label)}
:deep(.wt-cv){font:700 17px var(--vp-font-family-mono);fill:var(--pg-fg)}
:deep(.wt-cv.zero){fill:var(--pg-shipped)}
:deep(.wt-cn){font:400 10.5px var(--vp-font-family-mono);fill:var(--pg-dim);text-anchor:middle}
</style>
