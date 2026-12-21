<script setup>
// The sequel to the bounded walk. One word — owl:TransitiveProperty — and a
// profile that knows what the word means turn a walk the engine can run out of
// into a plain edge it can look up. The price is 2,490 new triples.
import StepFigure from './StepFigure.vue'

const PRE = `PREFIX ex: <http://example.org/>
`
const N = 70, CAP = 64, X0 = 60, X1 = 700, Y = 132
const X = i => X0 + (i / N) * (X1 - X0)
const TICKS = [0, 10, 20, 30, 40, 50, 60, 70]

// a representative fan — the closure is 2,485 edges, which is not a drawing
const ARCS = [[0,10],[0,22],[0,38],[0,54],[10,30],[10,55],[20,45],[20,68],
              [30,60],[35,70],[40,66],[50,70],[5,25],[15,42],[25,52],[45,69],
              [55,70],[60,70],[12,34],[28,58]]
const arc = (i, j, extra = 0) => {
  const h = Math.min(20 + (j - i) * 1.15, 96) + extra
  return `M ${X(i)} ${Y} Q ${(X(i) + X(j)) / 2} ${Y - h} ${X(j)} ${Y}`
}

const STEPS = [
  { file:'chain.nt', arcs:false, decl:'live', cut:false, hero:null,
    lead:'Seventy links, and one word about them.',
    cap:'The chain from the previous page, plus a single declaration: this property is transitive. That is one triple, and it says nothing about any particular pair of nodes — it says something about the property itself.',
    q:'SELECT (COUNT(*) AS ?edges) WHERE { ?s ex:partOf ?o }',
    panel:['71 triples', '70 edges · 1 declaration · nothing inferred yet'],
    expect:{ vars:['edges'], rows:[['70']] } },

  { file:'chain.nt', arcs:false, decl:'live', cut:false, hero:'miss',
    lead:'The question we want answered.',
    cap:'Is n0 part of n70? Asked as a plain triple pattern, the answer is no — and that is correct about the file. No triple in it says so. The connection is implied by seventy others and written down by none.',
    q:'ASK { ex:n0 ex:partOf ex:n70 }',
    panel:['not written down', 'the file does not contain the edge'],
    expect:{ ask:false } },

  { file:'chain.nt', arcs:false, decl:'live', cut:true, hero:'walk',
    lead:'Asked as a walk, it is true — but not here.',
    cap:'An engine with room to walk says true. pgRDF, with its depth cap at sixty-four, returns false and flags the truncation. This is exactly where the previous page stopped: the answer was wrong, and the counter was the only thing that said so.',
    q:'ASK { ex:n0 ex:partOf+ ex:n70 }',
    panel:['pgRDF: false · 1', 'bounded walk · truncation reported'],
    expect:{ ask:true } },

  { file:'chain.nt', arcs:false, decl:'dead', cut:true, hero:null,
    lead:'Reason under rdfs, and nothing happens.',
    cap:'Zero triples written, in eight hundredths of a millisecond. RDFS is not broken here — transitivity is simply not one of its rules. It read the declaration, had nothing to do with it, and correctly did nothing.',
    q:'SELECT (COUNT(*) AS ?impliedPairs) WHERE { ?a ex:partOf+ ?b }',
    panel:['rdfs · 0 written', '0.080 ms — the word means nothing to this profile'],
    expect:{ vars:['impliedPairs'], rows:[['2485']] } },

  { file:'chain.nt', arcs:true, decl:'used', cut:false, hero:null,
    lead:'Reason under owl-rl, and the implied becomes written.',
    cap:'Two thousand four hundred and eighty-five partOf edges — every pair of nodes the chain connects, now an actual row. The figure asks your browser to count the implied pairs by walking, and it gets the same number the engine wrote down.',
    q:'SELECT (COUNT(*) AS ?impliedPairs) WHERE { ?a ex:partOf+ ?b }',
    panel:['owl-rl · 2,490 written', '2,485 edges + 75 type triples · reasoning 7.2 ms'],
    expect:{ vars:['impliedPairs'], rows:[['2485']] } },

  { file:'chain.nt', arcs:true, decl:'used', cut:false, hero:'hit',
    lead:'Now ask the first question again.',
    cap:'True, with the completeness counter at zero, from a plain triple pattern with no path operator in it. There is no walk to bound because there is nothing left to walk — the conclusion is a row, and finding a row is what the database was already good at.',
    q:'SELECT (COUNT(*) AS ?reachableFromN0) WHERE { ex:n0 ex:partOf+ ?x }',
    panel:['true · 0 / 0', 'ASK n0 partOf n70 — no path operator, no cap'],
    expect:{ vars:['reachableFromN0'], rows:[['70']] } },
]
</script>

<template>
<StepFigure :steps="STEPS" :prefixes="PRE" viewBox="0 0 760 252"
            out-title="WHAT THE ASSERTED FILE IMPLIES"
            ck-label="answered here, in an engine with no depth cap,">
  <template #stage="{ step }">
    <!-- the one triple the whole page turns on -->
    <text :x="X0" y="24" :class="['wc-decl', step.decl]" style="text-anchor:start">ex:partOf a owl:TransitiveProperty .</text>
    <text v-if="step.decl === 'dead'" :x="X0 + 262" y="24" class="wc-dn" style="text-anchor:start">— no rdfs rule reads this</text>
    <text v-else-if="step.decl === 'used'" :x="X0 + 262" y="24" class="wc-du" style="text-anchor:start">— owl-rl has a rule for it</text>

    <!-- inferred edges, suggested: the real closure is 2,485 and is not a drawing -->
    <g v-if="step.arcs">
      <path v-for="(a, i) in ARCS" :key="i" :d="arc(a[0], a[1])" class="wc-arc"/>
      <path :d="arc(0, 70, 6)" :class="['wc-arc', 'hero', { on: step.hero === 'hit' }]"/>
    </g>

    <!-- the asserted chain -->
    <line :x1="X0" :y1="Y" :x2="X1" :y2="Y" class="wc-track"/>
    <line :x1="X0" :y1="Y" :x2="step.cut ? X(CAP) : X1" :y2="Y" class="wc-walked"/>
    <g v-if="step.cut">
      <line :x1="X(CAP)" :y1="Y" :x2="X1" :y2="Y" class="wc-lost"/>
      <line :x1="X(CAP)" :y1="Y - 11" :x2="X(CAP)" :y2="Y + 11" class="wc-capl"/>
    </g>
    <g v-for="t in TICKS" :key="t">
      <circle :cx="X(t)" :cy="Y" r="2.6" class="wc-dot"/>
      <text :x="X(t)" :y="Y + 20" class="wc-n">n{{ t }}</text>
    </g>
    <circle :cx="X(0)" :cy="Y" r="5.5" :class="['wc-end', { on: step.hero }]"/>
    <circle :cx="X(70)" :cy="Y" r="5.5" :class="['wc-end', { on: step.hero, miss: step.hero === 'miss' || step.hero === 'walk' }]"/>

    <!-- what that leaves you holding -->
    <rect x="20" y="168" width="720" height="68" rx="9" :class="['wc-pbg', step.hero]"/>
    <text x="38" y="200" :class="['wc-pv', step.hero]" style="text-anchor:start">{{ step.panel[0] }}</text>
    <text x="38" y="222" class="wc-pn" style="text-anchor:start">{{ step.panel[1] }}</text>
  </template>
</StepFigure>
</template>

<style scoped>
:deep(.wc-decl){font:650 11.5px var(--vp-font-family-mono);transition:fill .3s}
:deep(.wc-decl.live){fill:var(--pg-label)}
:deep(.wc-decl.dead){fill:var(--pg-dim);text-decoration:line-through}
:deep(.wc-decl.used){fill:var(--pg-accent)}
:deep(.wc-dn){font:400 10.5px var(--vp-font-family-mono);fill:var(--pg-dim)}
:deep(.wc-du){font:400 10.5px var(--vp-font-family-mono);fill:var(--pg-accent)}

:deep(.wc-arc){fill:none;stroke:var(--pg-accent);stroke-width:1.1;opacity:.3}
:deep(.wc-arc.hero){stroke-width:1.6;opacity:.45}
:deep(.wc-arc.hero.on){stroke-width:2.6;opacity:1}
:deep(.wc-track){stroke:var(--pg-rule2);stroke-width:1}
:deep(.wc-walked){stroke:var(--pg-fg);stroke-width:4;stroke-linecap:round;opacity:.72}
:deep(.wc-lost){stroke:var(--pg-err);stroke-width:3.5;stroke-linecap:round;stroke-dasharray:3 4}
:deep(.wc-capl){stroke:var(--pg-err);stroke-width:2}
:deep(.wc-dot){fill:var(--pg-dim)}
:deep(.wc-n){font:400 9px var(--vp-font-family-mono);fill:var(--pg-dim);text-anchor:middle}
:deep(.wc-end){fill:var(--pg-bg2);stroke:var(--pg-dim);stroke-width:2;transition:all .3s}
:deep(.wc-end.on){stroke:var(--pg-accent)}
:deep(.wc-end.miss){stroke:var(--pg-err)}

:deep(.wc-pbg){fill:var(--pg-card);stroke:var(--pg-rule2);stroke-width:1.2;transition:all .3s}
:deep(.wc-pbg.miss),:deep(.wc-pbg.walk){stroke:var(--pg-err);fill:rgba(177,58,58,.07)}
:deep(.wc-pbg.hit){stroke:var(--pg-shipped)}
:deep(.wc-pv){font:700 22px var(--vp-font-family-mono);fill:var(--pg-fg);transition:fill .3s}
:deep(.wc-pv.miss),:deep(.wc-pv.walk){fill:var(--pg-err)}
:deep(.wc-pv.hit){fill:var(--pg-shipped)}
:deep(.wc-pn){font:400 11.5px var(--vp-font-family-mono);fill:var(--pg-label)}
</style>
