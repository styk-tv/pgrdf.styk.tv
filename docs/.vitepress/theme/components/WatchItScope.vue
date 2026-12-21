<script setup>
// Validation judges one graph. A SPARQL query with no GRAPH clause judges all
// of them at once. Run the same question both ways over graphs that each
// conform, and the second way manufactures a violation that is nowhere in the
// data — plus answers from a graph nobody involved in the question.
import StepFigure from './StepFigure.vue'

const PRE = `PREFIX ex: <http://example.org/>
PREFIX foaf: <http://xmlns.com/foaf/0.1/>
`
const CARDS = [
  { id:'a', t:"today's import",       v:'+27-21-555-0101', nm:'"Alice Mbeki"', x:20  },
  { id:'b', t:"last night's copy",    v:'+27-21-555-0144', nm:'"Alice Mbeki"', x:268 },
  { id:'c', t:'a demo left behind',   v:'—',               nm:'"Alice"',       x:516 },
]
const CW = 224

const STEPS = [
  { file:'scope.a.nt', lit:['a'], scope:'GRAPH <…/today>', field:'v', verdict:'conforms',
    lead:'One graph, asked about one graph.',
    cap:'A shape says a person has at most one desk phone. This graph holds one. It conforms, over one focus node, and there is nothing more to say about it.',
    q:'SELECT ?phone WHERE { ex:alice ex:deskPhone ?phone }',
    expect:{ vars:['phone'], rows:[['+27-21-555-0101']] } },

  { file:'scope.b.nt', lit:['b'], scope:'GRAPH <…/last-night>', field:'v', verdict:'conforms',
    lead:'The copy beside it, asked the same way.',
    cap:'Also one phone, a different one. Also conforms, also one focus node. Two graphs, two clean verdicts, no violation anywhere in the store.',
    q:'SELECT ?phone WHERE { ex:alice ex:deskPhone ?phone }',
    expect:{ vars:['phone'], rows:[['+27-21-555-0144']] } },

  { file:'scope.union.nt', lit:['a','b'], scope:'no GRAPH clause', field:'v', verdict:'manufactured',
    lead:'Now ask without naming a graph.',
    cap:'Two phone numbers on one person — exactly what a maxCount of one forbids. Nothing is wrong with the data. The question was asked of every graph at once, and the answer is about a graph that does not exist.',
    q:'SELECT ?phone WHERE { ex:alice ex:deskPhone ?phone } ORDER BY ?phone',
    expect:{ vars:['phone'], rows:[['+27-21-555-0101'],['+27-21-555-0144']] } },

  { file:'scope.union.nt', lit:['a','b','c'], scope:'no GRAPH clause', field:'nm', verdict:'manufactured',
    lead:'And it is wider than you set up.',
    cap:'Two names now, and the second came from a graph that has nothing to do with this question — someone else\'s example, sitting in the same store. You did not include it. You just did not exclude it.',
    q:'SELECT DISTINCT ?name WHERE { ex:alice foaf:name ?name } ORDER BY ?name',
    expect:{ vars:['name'], rows:[['Alice'],['Alice Mbeki']] } },

  { file:'scope.union.nt', lit:['a','b','c'], scope:'no GRAPH clause', field:'nm', verdict:'silent',
    lead:'Does anything warn you?',
    cap:'No. The completeness counter reads zero and zero, and it is telling the truth: nothing was truncated, nothing was dropped. You asked about everything and got everything. There is no instrument for a question that was wider than you meant.',
    q:'SELECT (COUNT(DISTINCT ?name) AS ?names) WHERE { ex:alice foaf:name ?name }',
    expect:{ vars:['names'], rows:[['2']] } },

  { file:'scope.a.nt', lit:['a'], scope:'GRAPH <…/today>', field:'nm', verdict:'conforms',
    lead:'Name the graph, and it goes away.',
    cap:'One name, one phone, one verdict. The disagreement was never inside a graph — it was between graphs, which is a different question with a different answer, and worth asking on purpose.',
    q:'SELECT (COUNT(DISTINCT ?name) AS ?names) WHERE { ex:alice foaf:name ?name }',
    expect:{ vars:['names'], rows:[['1']] } },
]

const VERDICT = {
  conforms:     ['CONFORMS',           'one graph · one focus node'],
  manufactured: ['LOOKS LIKE A BREACH', 'and no graph holds it'],
  silent:       ['complete · 0 / 0',    'nothing truncated — and nothing warned'],
}
</script>

<template>
<StepFigure :steps="STEPS" :prefixes="PRE" viewBox="0 0 760 262"
            out-title="WHAT THE NAMED FILE HOLDS">
  <template #stage="{ step }">
    <!-- three graphs in one store; lit = inside this question's scope -->
    <g v-for="c in CARDS" :key="c.id">
      <rect :x="c.x" y="26" :width="CW" height="76" rx="9"
            :class="['ws-card', { lit: step.lit.includes(c.id),
                                  stray: c.id === 'c' && step.lit.includes('c') }]"/>
      <text :x="c.x + 14" y="47" class="ws-ct" style="text-anchor:start">{{ c.t }}</text>
      <text :x="c.x + 14" y="70" class="ws-ck" style="text-anchor:start">ex:deskPhone</text>
      <text :x="c.x + 14" y="70" class="ws-cv" style="text-anchor:start" dx="86">{{ c.v }}</text>
      <text :x="c.x + 14" y="88" class="ws-ck" style="text-anchor:start">foaf:name</text>
      <text :x="c.x + 14" y="88" class="ws-cv" style="text-anchor:start" dx="86">{{ c.nm }}</text>
      <line :x1="c.x + 12" :y1="step.field === 'v' ? 75 : 93" :x2="c.x + CW - 12"
            :y2="step.field === 'v' ? 75 : 93"
            :class="['ws-ul', { on: step.lit.includes(c.id) }]"/>
    </g>

    <!-- the scope the question actually had -->
    <rect x="20" y="118" width="720" height="34" rx="8"
          :class="['ws-sbg', { wide: step.scope === 'no GRAPH clause' }]"/>
    <text x="38" y="140" class="ws-sk" style="text-anchor:start">SCOPE</text>
    <text x="100" y="140" :class="['ws-sv', { wide: step.scope === 'no GRAPH clause' }]"
          style="text-anchor:start">{{ step.scope }}</text>
    <text x="722" y="140" style="text-anchor:end"
          :class="['ws-sn', { wide: step.scope === 'no GRAPH clause' }]">{{ step.lit.length }} of 3 graphs answered</text>

    <!-- and what that scope made the data look like -->
    <rect x="20" y="164" width="720" height="76" rx="9" :class="['ws-vbg', step.verdict]"/>
    <text x="38" y="196" :class="['ws-vt', step.verdict]" style="text-anchor:start">{{ VERDICT[step.verdict][0] }}</text>
    <text x="38" y="220" class="ws-vn" style="text-anchor:start">{{ VERDICT[step.verdict][1] }}</text>
  </template>
</StepFigure>
</template>

<style scoped>
:deep(.ws-card){fill:var(--pg-bg2);stroke:var(--pg-rule2);stroke-width:1;opacity:.42;transition:all .35s}
:deep(.ws-card.lit){fill:var(--pg-card);stroke:var(--pg-accent);stroke-width:1.8;opacity:1}
:deep(.ws-card.stray){stroke:var(--pg-err);stroke-width:2}
:deep(.ws-ct){font:650 11.5px var(--vp-font-family-base);fill:var(--pg-fg)}
:deep(.ws-ck){font:400 9.5px var(--vp-font-family-mono);fill:var(--pg-dim)}
:deep(.ws-cv){font:400 10.5px var(--vp-font-family-mono);fill:var(--pg-body)}
:deep(.ws-ul){stroke:var(--pg-accent);stroke-width:1.6;opacity:0;transition:opacity .35s}
:deep(.ws-ul.on){opacity:.55}

:deep(.ws-sbg){fill:var(--pg-card);stroke:var(--pg-rule2);stroke-width:1;transition:all .3s}
:deep(.ws-sbg.wide){stroke:var(--pg-err);stroke-width:1.6;fill:rgba(177,58,58,.06)}
:deep(.ws-sk){font:650 9.5px var(--vp-font-family-base);letter-spacing:.1em;fill:var(--pg-dim)}
:deep(.ws-sv){font:650 12px var(--vp-font-family-mono);fill:var(--pg-body)}
:deep(.ws-sv.wide){fill:var(--pg-err)}
:deep(.ws-sn){font:400 10.5px var(--vp-font-family-mono);fill:var(--pg-dim);text-anchor:end}
:deep(.ws-sn.wide){fill:var(--pg-err)}

:deep(.ws-vbg){fill:var(--pg-card);stroke:var(--pg-rule2);stroke-width:1.2;transition:all .3s}
:deep(.ws-vbg.conforms){stroke:var(--pg-shipped);fill:var(--pg-t-ok-bg,var(--pg-card))}
:deep(.ws-vbg.manufactured){stroke:var(--pg-err);fill:rgba(177,58,58,.07)}
:deep(.ws-vt){font:700 20px var(--vp-font-family-mono);fill:var(--pg-fg);transition:fill .3s}
:deep(.ws-vt.conforms){fill:var(--pg-shipped)}
:deep(.ws-vt.manufactured){fill:var(--pg-err)}
:deep(.ws-vt.silent){fill:var(--pg-dim)}
:deep(.ws-vn){font:400 12px var(--vp-font-family-mono);fill:var(--pg-label)}
</style>
