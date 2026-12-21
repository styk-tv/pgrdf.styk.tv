<script setup>
// sh:severity sh:Warning records a severity and softens nothing. Under SHACL
// 1.0 conforms is true only when there are NO results at all, so a warning
// returns the same false a violation does — and the lifecycle stops the same.
import StepFigure from './StepFigure.vue'

const PRE = `PREFIX sh: <http://www.w3.org/ns/shacl#>
PREFIX ex: <http://example.org/>
`
const RULES = [
  { path:'ex:version', sev:'Violation', note:'default severity', x:38 },
  { path:'ex:owner',   sev:'Warning',   note:'sh:severity sh:Warning', x:392 },
]
const RW = 330

const STEPS = [
  { file:'sev.shapes.nt', results:[], conforms:null, state:null,
    lead:'Two rules, and one of them you softened.',
    cap:'A release must state its version, and should name an owner. The second carries sh:severity sh:Warning, which is the obvious way to say this one is advice. Hold on to what you expect that to do.',
    q:'SELECT (COUNT(*) AS ?softened) WHERE { ?p sh:severity sh:Warning }',
    expect:{ vars:['softened'], rows:[['1']] } },

  { file:'sev.a.nt', results:[{ n:'ex:r1', p:'ex:owner', s:'Warning' }], conforms:null, state:null,
    lead:'One release. It has a version and no owner.',
    cap:'Only the softened rule fails, and the report says so precisely: the failing node, the failing path, the message you wrote, and resultSeverity sh:Warning. The severity is recorded, exactly as it should be.',
    q:'SELECT (COUNT(*) AS ?withOwner) WHERE { ?r a ex:Release ; ex:owner ?o }',
    expect:{ vars:['withOwner'], rows:[['0']] } },

  { file:'sev.a.nt', results:[{ n:'ex:r1', p:'ex:owner', s:'Warning' }], conforms:false, state:null,
    lead:'And then the boolean.',
    cap:'False. One warning, no violations, and the graph does not conform. This is not a bug and not pgRDF being strict — it is what SHACL says. Conformance is about whether any results were produced at all.',
    q:'SELECT (COUNT(*) AS ?releases) WHERE { ?r a ex:Release }',
    expect:{ vars:['releases'], rows:[['1']] } },

  { file:'sev.b.nt', results:[{ n:'ex:r1', p:'ex:owner', s:'Warning' },
                               { n:'ex:r2', p:'ex:owner', s:'Warning' },
                               { n:'ex:r2', p:'ex:version', s:'Violation' }], conforms:null, state:null,
    lead:'Now add a release with no version at all.',
    cap:'Three results across two focus nodes: two warnings and one genuine violation. The report distinguishes them perfectly — every result carries its own severity, and you can count them.',
    q:'SELECT (COUNT(*) AS ?withVersion) WHERE { ?r a ex:Release ; ex:version ?v }',
    expect:{ vars:['withVersion'], rows:[['1']] } },

  { file:'sev.b.nt', results:[{ n:'ex:r1', p:'ex:owner', s:'Warning' },
                               { n:'ex:r2', p:'ex:owner', s:'Warning' },
                               { n:'ex:r2', p:'ex:version', s:'Violation' }], conforms:false, state:null,
    lead:'The same boolean as before.',
    cap:'False, exactly as it was with a single warning. Two situations a reader would treat completely differently, and one bit that cannot tell them apart. The severities are in the report; they are not in the verdict.',
    q:'SELECT (COUNT(*) AS ?releases) WHERE { ?r a ex:Release }',
    expect:{ vars:['releases'], rows:[['2']] } },

  { file:'sev.a.nt', results:[{ n:'ex:r1', p:'ex:owner', s:'Warning' }], conforms:false, state:'stopped',
    lead:'Back to the graph whose only finding was a warning.',
    cap:'It never reached validated, so checkpoint refuses and names the order. The word warning changed what the report says about the finding. It changed nothing about what the pipeline does with it.',
    q:'SELECT (COUNT(*) AS ?softened) WHERE { ?p sh:severity sh:Warning }',
    expect:{ vars:['softened'], rows:[['0']] } },
]
</script>

<template>
<StepFigure :steps="STEPS" :prefixes="PRE" viewBox="0 0 760 266"
            out-title="WHAT THE NAMED FILE HOLDS">
  <template #stage="{ step }">
    <!-- the two rules, one of them marked as advice -->
    <g v-for="r in RULES" :key="r.path">
      <rect :x="r.x" y="22" :width="RW" height="44" rx="8" :class="['ww2-r', r.sev.toLowerCase()]"/>
      <text :x="r.x + 13" y="41" class="ww2-rp" style="text-anchor:start">{{ r.path }}</text>
      <text :x="r.x + 13" y="57" class="ww2-rn" style="text-anchor:start">{{ r.note }}</text>
      <text :x="r.x + RW - 13" y="47" :class="['ww2-rs', r.sev.toLowerCase()]" style="text-anchor:end">{{ r.sev }}</text>
    </g>

    <!-- the results, each carrying its own severity -->
    <text x="38" y="88" class="ww2-h" style="text-anchor:start">RESULTS</text>
    <text v-if="!step.results.length" x="38" y="110" class="ww2-none" style="text-anchor:start">none yet — no data validated</text>
    <g v-for="(r, i) in step.results" :key="i">
      <rect x="38" :y="96 + i * 26" width="684" height="22" rx="5" :class="['ww2-row', r.s.toLowerCase()]"/>
      <text x="50" :y="111 + i * 26" class="ww2-rf" style="text-anchor:start">{{ r.n }}</text>
      <text x="150" :y="111 + i * 26" class="ww2-rr" style="text-anchor:start">{{ r.p }}</text>
      <text x="710" :y="111 + i * 26" :class="['ww2-rv', r.s.toLowerCase()]" style="text-anchor:end">sh:{{ r.s }}</text>
    </g>

    <!-- the one bit everyone reads -->
    <rect x="38" y="186" width="330" height="62" rx="9" :class="['ww2-cb', { on: step.conforms === false }]"/>
    <text x="54" y="208" class="ww2-ck" style="text-anchor:start">sh:conforms</text>
    <text x="54" y="238" :class="['ww2-cv', { on: step.conforms === false }]" style="text-anchor:start">{{ step.conforms === null ? '—' : String(step.conforms) }}</text>
    <text v-if="step.conforms === false" x="352" y="238" class="ww2-cn" style="text-anchor:end">same answer either way</text>

    <rect x="392" y="186" width="330" height="62" rx="9" :class="['ww2-sb', { stop: step.state === 'stopped' }]"/>
    <template v-if="step.state === 'stopped'">
      <text x="408" y="208" class="ww2-sk" style="text-anchor:start">checkpoint — REFUSED</text>
      <text x="408" y="228" class="ww2-st" style="text-anchor:start">requires [validated] — is 'materialized'</text>
      <text x="408" y="243" class="ww2-st" style="text-anchor:start">cure: import → materialize → validate → checkpoint</text>
    </template>
    <text v-else x="557" y="221" class="ww2-sn">what the pipeline does with it — two steps on</text>
  </template>
</StepFigure>
</template>

<style scoped>
:deep(.ww2-r){fill:var(--pg-card);stroke:var(--pg-rule2);stroke-width:1.2}
:deep(.ww2-r.warning){stroke:var(--pg-gated);stroke-width:1.6}
:deep(.ww2-rp){font:650 12.5px var(--vp-font-family-mono);fill:var(--pg-fg)}
:deep(.ww2-rn){font:400 10px var(--vp-font-family-mono);fill:var(--pg-dim)}
:deep(.ww2-rs){font:650 10.5px var(--vp-font-family-mono);fill:var(--pg-err)}
:deep(.ww2-rs.warning){fill:var(--pg-gated)}

:deep(.ww2-h){font:650 9.5px var(--vp-font-family-base);letter-spacing:.1em;fill:var(--pg-dim)}
:deep(.ww2-none){font:400 11px var(--vp-font-family-mono);fill:var(--pg-dim)}
:deep(.ww2-row){fill:rgba(177,58,58,.07);stroke:var(--pg-err);stroke-width:1}
:deep(.ww2-row.warning){fill:var(--pg-card);stroke:var(--pg-gated)}
:deep(.ww2-rf){font:650 11px var(--vp-font-family-mono);fill:var(--pg-fg)}
:deep(.ww2-rr){font:400 11px var(--vp-font-family-mono);fill:var(--pg-label)}
:deep(.ww2-rv){font:650 10.5px var(--vp-font-family-mono);fill:var(--pg-err)}
:deep(.ww2-rv.warning){fill:var(--pg-gated)}

:deep(.ww2-cb){fill:var(--pg-bg2);stroke:var(--pg-rule2);stroke-width:1.2;transition:all .3s}
:deep(.ww2-cb.on){stroke:var(--pg-err);stroke-width:2;fill:rgba(177,58,58,.07)}
:deep(.ww2-ck){font:650 10.5px var(--vp-font-family-mono);fill:var(--pg-dim);letter-spacing:.04em}
:deep(.ww2-cv){font:700 26px var(--vp-font-family-mono);fill:var(--pg-dim);transition:fill .3s}
:deep(.ww2-cv.on){fill:var(--pg-err)}
:deep(.ww2-cn){font:400 10.5px var(--vp-font-family-mono);fill:var(--pg-err)}

:deep(.ww2-sb){fill:none;stroke:var(--pg-rule2);stroke-width:1;stroke-dasharray:4 4;transition:all .3s}
:deep(.ww2-sb.stop){fill:rgba(177,58,58,.07);stroke:var(--pg-err);stroke-width:1.6;stroke-dasharray:none}
:deep(.ww2-sk){font:650 11.5px var(--vp-font-family-mono);fill:var(--pg-err)}
:deep(.ww2-st){font:400 10px var(--vp-font-family-mono);fill:var(--pg-label)}
:deep(.ww2-sn){font:400 10.5px var(--vp-font-family-mono);fill:var(--pg-dim);text-anchor:middle}
</style>
