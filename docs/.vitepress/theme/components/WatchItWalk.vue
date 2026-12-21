<script setup>
// A chain of 70 links, and a walk that stops at 64. Every row it returns is
// true; the set is short; and on an ASK the same cap turns "short" into
// "wrong". The engine says so every time — in a counter you have to read.
import StepFigure from './StepFigure.vue'

const PRE = `PREFIX ex: <http://example.org/>
`
const N = 70, CAP = 64
const X0 = 60, X1 = 700
const X = i => X0 + (Math.min(i, N) / N) * (X1 - X0)
const TICKS = [0, 10, 20, 30, 40, 50, 60, 70]

const STEPS = [
  { file:'chain.nt', start:0, pg:'64', trunc:1, verdict:'short',
    lead:'Count everything reachable from the first node.',
    cap:'Seventy links, and sixty-four come back. Not an error, not a warning you have to go looking for — the call reports one truncation, in this call, right beside the rows.',
    q:'SELECT (COUNT(*) AS ?reached) WHERE { ex:n0 ex:partOf+ ?x }',
    pgNote:'nodes reached — of 70 that are',
    expect:{ vars:['reached'], rows:[['70']] } },

  { file:'chain.nt', start:0, pg:'n63 · n64', trunc:1, verdict:'short',
    lead:'Where exactly did it stop?',
    cap:'At n64, dead on the cap. The two rows it returned are both true — n63 and n64 really are downstream of n0. The two it did not return are equally true, and absent.',
    q:'SELECT ?x WHERE { ex:n0 ex:partOf+ ?x . FILTER(?x IN (ex:n63, ex:n64, ex:n65, ex:n70)) } ORDER BY ?x',
    pgNote:'returned — n65 and n70 were not',
    expect:{ vars:['x'], rows:[['http://example.org/n63'],['http://example.org/n64'],
                              ['http://example.org/n65'],['http://example.org/n70']] } },

  { file:'chain.nt', start:0, pg:'false', trunc:1, verdict:'wrong',
    lead:'Now ask it as a yes-or-no question.',
    cap:'This is the moment that matters. n0 is connected to n70 — the chain is right there in the graph. The bounded walk cannot reach it, so the answer is no. A short list is a partial truth. A false boolean is not.',
    q:'ASK { ex:n0 ex:partOf+ ex:n70 }',
    pgNote:'the true answer is true',
    expect:{ ask:true } },

  { file:'chain.nt', start:0, pg:'54000', trunc:null, verdict:'refused',
    lead:'Ask for it to refuse instead.',
    cap:'One flag turns the silent shortfall into a typed refusal: program_limit_exceeded, with the limit it hit named in the message. No rows, no boolean, nothing to misread.',
    q:'SELECT (COUNT(*) AS ?reached) WHERE { ex:n0 ex:partOf+ ?x }',
    pgNote:'program_limit_exceeded · complete = true',
    expect:{ vars:['reached'], rows:[['70']] } },

  { file:'chain.nt', start:10, pg:'60', trunc:0, verdict:'whole',
    lead:'Same graph, same path, start ten links in.',
    cap:'Sixty to go and sixty-four allowed, so the walk finishes. Nothing about the query changed and nothing about the data changed — only the distance left to cover.',
    q:'SELECT (COUNT(*) AS ?reached) WHERE { ex:n10 ex:partOf+ ?x }',
    pgNote:'nodes reached — and that is all of them',
    expect:{ vars:['reached'], rows:[['60']] } },

  { file:'chain.nt', start:10, pg:'true', trunc:0, verdict:'whole',
    lead:'And the same yes-or-no question.',
    cap:'True, with the counter at zero. The identical question about the identical graph answered correctly, because the walk had room. Which is why the counter, not the answer, is the thing to check.',
    q:'ASK { ex:n10 ex:partOf+ ex:n70 }',
    pgNote:'and the counter agrees it is the whole answer',
    expect:{ ask:true } },
]

const BADGE = { short:'SHORT', wrong:'WRONG', refused:'REFUSED', whole:'WHOLE' }
const capAt = s => Math.min(s.start + CAP, N)
const over  = s => s.start + CAP < N
</script>

<template>
<StepFigure :steps="STEPS" :prefixes="PRE" viewBox="0 0 760 248"
            out-title="WHAT IS TRUE OF THE CHAIN"
            ck-label="confirmed here, in an engine with no depth cap,">
  <template #stage="{ step }">
    <!-- the chain: 70 links, drawn to scale -->
    <text :x="X0" y="34" class="ww-k" style="text-anchor:start">ex:n{{ step.start }} ex:partOf+ ?x — ONE CHAIN, 70 LINKS LONG</text>

    <line :x1="X0" y1="72" :x2="X1" y2="72" class="ww-track"/>
    <line v-if="step.start > 0" :x1="X0" y1="72" :x2="X(step.start)" y2="72" class="ww-before"/>
    <line :x1="X(step.start)" y1="72" :x2="X(capAt(step))" y2="72" class="ww-walked"/>
    <line v-if="over(step)" :x1="X(capAt(step))" y1="72" :x2="X1" y2="72" class="ww-lost"/>

    <g v-for="t in TICKS" :key="t">
      <circle :cx="X(t)" cy="72" r="2.6" class="ww-dot"/>
      <text :x="X(t)" y="94" class="ww-n">n{{ t }}</text>
    </g>

    <!-- where the walk begins, and where it is cut off -->
    <circle :cx="X(step.start)" cy="72" r="6" class="ww-start"/>
    <text :x="X(step.start)" y="54" class="ww-sl">start</text>

    <g v-if="over(step)">
      <line :x1="X(capAt(step))" y1="60" :x2="X(capAt(step))" y2="84" class="ww-capl"/>
      <text :x="X(capAt(step))" y="54" class="ww-cl">cap 64</text>
      <text :x="(X(capAt(step)) + X1) / 2" y="114" class="ww-lostl">{{ N - capAt(step) }} never reached</text>
    </g>
    <text v-else :x="(X(step.start) + X1) / 2" y="114" class="ww-okl">the walk ran out of chain before it ran out of room</text>

    <!-- what pgRDF handed back, and whether it said so -->
    <rect x="20" y="132" width="540" height="94" rx="9" class="ww-pbg"/>
    <text x="38" y="155" class="ww-pk" style="text-anchor:start"><tspan class="ww-pgm">pg</tspan>RDF RETURNED</text>
    <text x="38" y="192" :class="['ww-pv', step.verdict]" style="text-anchor:start">{{ step.pg }}</text>
    <text x="38" y="213" class="ww-pn" style="text-anchor:start">{{ step.pgNote }}</text>

    <rect x="576" y="132" width="164" height="94" rx="9" :class="['ww-vbg', step.verdict]"/>
    <text x="658" y="157" :class="['ww-vb', step.verdict]">{{ BADGE[step.verdict] }}</text>
    <text x="658" y="186" class="ww-tk">path_depth_</text>
    <text x="658" y="199" class="ww-tk">truncations</text>
    <text x="658" y="218" :class="['ww-tv', { hit: step.trunc }]">{{ step.trunc === null ? '—' : step.trunc }}</text>
  </template>
</StepFigure>
</template>

<style scoped>
:deep(.ww-k){font:650 9.5px var(--vp-font-family-base);letter-spacing:.1em;fill:var(--pg-dim)}
:deep(.ww-track){stroke:var(--pg-rule2);stroke-width:1}
:deep(.ww-before){stroke:var(--pg-rule2);stroke-width:4;stroke-linecap:round;opacity:.5}
:deep(.ww-walked){stroke:var(--pg-accent);stroke-width:5;stroke-linecap:round;transition:all .4s}
:deep(.ww-lost){stroke:var(--pg-err);stroke-width:4;stroke-linecap:round;stroke-dasharray:3 4}
:deep(.ww-dot){fill:var(--pg-dim)}
:deep(.ww-n){font:400 9px var(--vp-font-family-mono);fill:var(--pg-dim);text-anchor:middle}
:deep(.ww-start){fill:var(--pg-bg2);stroke:var(--pg-accent);stroke-width:2.4;transition:all .4s}
:deep(.ww-sl){font:650 9.5px var(--vp-font-family-mono);fill:var(--pg-accent);text-anchor:middle}
:deep(.ww-capl){stroke:var(--pg-err);stroke-width:2}
:deep(.ww-cl){font:650 9.5px var(--vp-font-family-mono);fill:var(--pg-err);text-anchor:middle}
:deep(.ww-lostl){font:400 10.5px var(--vp-font-family-mono);fill:var(--pg-err);text-anchor:middle}
:deep(.ww-okl){font:400 10.5px var(--vp-font-family-mono);fill:var(--pg-shipped);text-anchor:middle}

:deep(.ww-pbg){fill:var(--pg-card);stroke:var(--pg-rule2);stroke-width:1}
:deep(.ww-pk){font:650 9.5px var(--vp-font-family-base);letter-spacing:.1em;fill:var(--pg-dim)}
:deep(.ww-pv){font:700 27px var(--vp-font-family-mono);fill:var(--pg-fg);transition:fill .3s}
:deep(.ww-pv.wrong),:deep(.ww-pv.refused){fill:var(--pg-err)}
:deep(.ww-pv.whole){fill:var(--pg-shipped)}
:deep(.ww-pv.short){fill:var(--pg-accent)}
:deep(.ww-pgm){text-transform:none}
:deep(.ww-pn){font:400 11.5px var(--vp-font-family-mono);fill:var(--pg-label)}

:deep(.ww-vbg){fill:var(--pg-bg2);stroke:var(--pg-rule2);stroke-width:1.4;transition:all .3s}
:deep(.ww-vbg.wrong),:deep(.ww-vbg.refused){stroke:var(--pg-err);fill:rgba(177,58,58,.07)}
:deep(.ww-vbg.whole){stroke:var(--pg-shipped)}
:deep(.ww-vbg.short){stroke:var(--pg-accent)}
:deep(.ww-vb){font:700 13px var(--vp-font-family-base);letter-spacing:.14em;
  fill:var(--pg-dim);text-anchor:middle;transition:fill .3s}
:deep(.ww-vb.wrong),:deep(.ww-vb.refused){fill:var(--pg-err)}
:deep(.ww-vb.whole){fill:var(--pg-shipped)}
:deep(.ww-vb.short){fill:var(--pg-accent)}
:deep(.ww-tk){font:400 9px var(--vp-font-family-mono);fill:var(--pg-dim);text-anchor:middle}
:deep(.ww-tv){font:700 17px var(--vp-font-family-mono);fill:var(--pg-dim);text-anchor:middle}
:deep(.ww-tv.hit){fill:var(--pg-err)}
</style>
