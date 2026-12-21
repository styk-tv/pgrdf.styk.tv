<script setup>
// An RDF list is ordered. A SPARQL query reads it as a set. Three forms that
// all look reasonable return all four members, in three different orders,
// none of them the authored one — and a fourth form recovers it by counting.
import StepFigure from './StepFigure.vue'

const PRE = `PREFIX sh: <http://www.w3.org/ns/shacl#>
PREFIX rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#>
PREFIX ex: <http://example.org/>
`
const AUTHORED = ['draft', 'in-review', 'published', 'withdrawn']
const CW = 160, CX = [38, 215, 392, 569]

const STEPS = [
  { file:'list.nt', cells:false, got:null, verdict:'plain',
    lead:'Four allowed values, written the way anyone would write them.',
    cap:'One line of Turtle inside a property shape. It reads as a list because that is what the brackets mean, and the order on the page is the order someone chose.',
    q:'SELECT (COUNT(*) AS ?triples) WHERE { ?s ?p ?o }',
    panel:['14 triples', 'the whole shape — and most of them are the list'],
    expect:{ vars:['triples'], rows:[['14']] } },

  { file:'list.nt', cells:true, got:null, verdict:'plain',
    lead:'This is what those brackets actually are.',
    cap:'Four unnamed cells, each holding one value and a pointer to the next, the last pointing at rdf:nil. Eight triples for four values. The order is not a property of the list — it is the chain itself.',
    q:'SELECT (COUNT(*) AS ?cells) WHERE { ?c rdf:first ?v }',
    panel:['4 cells', 'rdf:first holds the value · rdf:rest holds the rest'],
    expect:{ vars:['cells'], rows:[['4']] } },

  { file:'list.nt', cells:true, got:['in-review','published','withdrawn','draft'], verdict:'wrong',
    lead:'Read it back with a sequence path.',
    cap:'All four values come back, correctly — and not in the order they were written. Nothing is missing and nothing is wrong except the arrangement, which is the part nobody checks.',
    q:'SELECT (COUNT(DISTINCT ?v) AS ?members) WHERE { ?ps sh:in/rdf:rest*/rdf:first ?v }',
    panel:['4 of 4 members', 'and not one of them where it was put'],
    expect:{ vars:['members'], rows:[['4']] } },

  { file:'list.nt', cells:true, got:['published','in-review','draft','withdrawn'], verdict:'wrong',
    lead:'Write the same thing out longhand instead.',
    cap:'Three patterns rather than a path, same engine, same file, same four values — and a different wrong order again. The two queries are equivalent in what they ask for. They are not equivalent in what comes out.',
    q:'SELECT (COUNT(*) AS ?members) WHERE { ?ps sh:in ?l . ?l rdf:rest* ?n . ?n rdf:first ?v }',
    panel:['4 of 4 members', 'a second order, equally unasked for'],
    expect:{ vars:['members'], rows:[['4']] } },

  { file:'list.nt', cells:true, got:['draft','withdrawn','in-review','published'], verdict:'wrong',
    lead:'And a different engine, on the same two queries.',
    cap:'pgRDF returns a third order, and returns it for both forms. Three orders from three readings of one list. Each is a correct answer to what was actually asked, because none of them asked about order at all.',
    q:'ASK { ?ps sh:in/rdf:rest*/rdf:first "draft" }',
    panel:['4 of 4 members', 'three readings · three orders · one list'],
    expect:{ ask:true } },

  { file:'list.nt', cells:true, got:AUTHORED, verdict:'right',
    lead:'Ask how far each cell is from the end.',
    cap:'Every cell can reach itself and everything after it, so the head reaches the most and the last reaches the fewest. Order by that count and the authored sequence comes back exactly. The order was never lost — it was never requested.',
    q:'SELECT ?v (COUNT(?m) AS ?cellsToEnd) WHERE { ?ps sh:in ?l . ?l rdf:rest* ?n . ?n rdf:first ?v . ?n rdf:rest* ?m } GROUP BY ?n ?v ORDER BY DESC(?cellsToEnd)',
    panel:['5 · 4 · 3 · 2', 'distance to the end — and the list is back in order'],
    expect:{ vars:['v','cellsToEnd'], rows:[['draft','5'],['in-review','4'],['published','3'],['withdrawn','2']] } },
]
const pos = v => AUTHORED.indexOf(v)
</script>

<template>
<StepFigure :steps="STEPS" :prefixes="PRE" viewBox="0 0 760 256"
            out-title="WHAT THE SHAPE FILE HOLDS"
            ck-label="membership confirmed here — the one thing that never varies,">
  <template #stage="{ step }">
    <text x="38" y="22" class="wl-src" style="text-anchor:start">sh:in ( "draft" "in-review" "published" "withdrawn" )</text>

    <!-- what a list is: cells, not brackets -->
    <g v-if="step.cells">
      <g v-for="(v, i) in AUTHORED" :key="v">
        <rect :x="CX[i]" y="40" :width="CW" height="50" rx="8" class="wl-cell"/>
        <text :x="CX[i] + 12" y="60" class="wl-ck" style="text-anchor:start">rdf:first</text>
        <text :x="CX[i] + 12" y="79" class="wl-cv" style="text-anchor:start">"{{ v }}"</text>
        <line v-if="i < 3" :x1="CX[i] + CW" y1="65" :x2="CX[i + 1] - 2" y2="65" class="wl-rest"/>
      </g>
      <text x="740" y="104" class="wl-nil" style="text-anchor:end">each rdf:rest points at the next cell — the last at rdf:nil</text>
    </g>

    <!-- the order this reading produced -->
    <g v-if="step.got">
      <text x="38" y="118" class="wl-h" style="text-anchor:start">ORDER RETURNED</text>
      <g v-for="(v, i) in step.got" :key="'g' + i">
        <rect :x="CX[i]" y="128" :width="CW" height="34" rx="7"
              :class="['wl-chip', pos(v) === i ? 'ok' : 'off']"/>
        <text :x="CX[i] + CW / 2" y="150" :class="['wl-cht', pos(v) === i ? 'ok' : 'off']">{{ v }}</text>
        <text :x="CX[i] + CW / 2" y="174" class="wl-was">written {{ pos(v) + 1 }}{{ pos(v) === i ? '' : ' — now ' + (i + 1) }}</text>
      </g>
    </g>

    <rect x="20" y="186" width="720" height="60" rx="9" :class="['wl-pbg', step.verdict]"/>
    <text x="38" y="214" :class="['wl-pv', step.verdict]" style="text-anchor:start">{{ step.panel[0] }}</text>
    <text x="38" y="234" class="wl-pn" style="text-anchor:start">{{ step.panel[1] }}</text>
  </template>
</StepFigure>
</template>

<style scoped>
:deep(.wl-src){font:650 12px var(--vp-font-family-mono);fill:var(--pg-accent)}
:deep(.wl-cell){fill:var(--pg-card);stroke:var(--pg-rule2);stroke-width:1.2}
:deep(.wl-ck){font:400 9px var(--vp-font-family-mono);fill:var(--pg-dim)}
:deep(.wl-cv){font:650 12.5px var(--vp-font-family-mono);fill:var(--pg-fg)}
:deep(.wl-rest){stroke:var(--pg-rule2);stroke-width:1.6}
:deep(.wl-nil){font:400 10px var(--vp-font-family-mono);fill:var(--pg-dim)}

:deep(.wl-h){font:650 9.5px var(--vp-font-family-base);letter-spacing:.1em;fill:var(--pg-dim)}
:deep(.wl-chip){transition:all .3s}
:deep(.wl-chip.ok){fill:var(--pg-card);stroke:var(--pg-shipped);stroke-width:1.6}
:deep(.wl-chip.off){fill:rgba(177,58,58,.07);stroke:var(--pg-err);stroke-width:1.4}
:deep(.wl-cht){font:650 12.5px var(--vp-font-family-mono);text-anchor:middle}
:deep(.wl-cht.ok){fill:var(--pg-shipped)}
:deep(.wl-cht.off){fill:var(--pg-err)}
:deep(.wl-was){font:400 9px var(--vp-font-family-mono);fill:var(--pg-dim);text-anchor:middle}

:deep(.wl-pbg){fill:var(--pg-card);stroke:var(--pg-rule2);stroke-width:1.2;transition:all .3s}
:deep(.wl-pbg.wrong){stroke:var(--pg-err);fill:rgba(177,58,58,.07)}
:deep(.wl-pbg.right){stroke:var(--pg-shipped)}
:deep(.wl-pv){font:700 21px var(--vp-font-family-mono);fill:var(--pg-fg);transition:fill .3s}
:deep(.wl-pv.wrong){fill:var(--pg-err)}
:deep(.wl-pv.right){fill:var(--pg-shipped)}
:deep(.wl-pn){font:400 11.5px var(--vp-font-family-mono);fill:var(--pg-label)}
</style>
