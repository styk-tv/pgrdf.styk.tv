<script setup>
// One triple — sh:deactivated true — turns three violations into a clean,
// checkpointable pass. The focus count is the same, the shape inventory is
// byte-identical, and the VACUOUS guard does not fire, because it measures
// whether a shape COULD select anything, not whether anything ran.
import StepFigure from './StepFigure.vue'

const PRE = `PREFIX sh: <http://www.w3.org/ns/shacl#>
PREFIX ex: <http://example.org/>
`
const SHAPE = [
  'ex:ReleaseShape a sh:NodeShape ;',
  '  sh:targetClass ex:Release ;',
  '  sh:property [ sh:path ex:version ;',
  '               sh:minCount 1 ] .',
]
const OFF_LINE = '  sh:deactivated true ;'

const STEPS = [
  { file:'off.data.nt', off:false, verdict:null, inst:false,
    lead:'Three releases. Not one of them states a version.',
    cap:'And a shape that says a release must. Whatever happens next, these three are the nodes it is about — that part is not in question at any point on this page.',
    q:'SELECT (COUNT(*) AS ?releases) WHERE { ?r a ex:Release }',
    expect:{ vars:['releases'], rows:[['3']] } },

  { file:'off.data.nt', off:false, verdict:'violations', inst:false,
    lead:'Run it, and the shape does its job.',
    cap:'Three focus nodes, three results, one per release, each naming ex:version and carrying the message the shape was given. This is the answer you wanted.',
    q:'SELECT (COUNT(*) AS ?withVersion) WHERE { ?r a ex:Release ; ex:version ?v }',
    expect:{ vars:['withVersion'], rows:[['0']] } },

  { file:'off.shapes.nt', off:true, verdict:null, inst:false,
    lead:'Now add one triple to the shapes graph.',
    cap:'sh:deactivated true. Someone turns a rule off while they work on it, or while a migration runs, and the line is one of forty in a file nobody reads top to bottom.',
    q:'SELECT (COUNT(*) AS ?switchedOff) WHERE { ?s sh:deactivated true }',
    expect:{ vars:['switchedOff'], rows:[['1']] } },

  { file:'off.shapes.nt', off:true, verdict:'conforms', inst:false,
    lead:'Run it again. Same data, same target.',
    cap:'Conforms. Zero results. Three focus nodes, exactly as before — the shape still selects all three releases, and then says yes to every one of them. The spec is explicit about this: all terms conform to a deactivated shape.',
    q:'SELECT (COUNT(*) AS ?stillTargeted) WHERE { ?s sh:targetClass ex:Release }',
    expect:{ vars:['stillTargeted'], rows:[['1']] } },

  { file:'off.shapes.nt', off:true, verdict:'conforms', inst:true,
    lead:'So ask the instruments which one you are looking at.',
    cap:'The shape inventory returns the same answer for both graphs, field for field: one node shape, targeted, one property shape, nothing untargeted. The focus count is three either way. Neither says a rule is switched off.',
    q:'SELECT (COUNT(*) AS ?propertyShapes) WHERE { ?s sh:property ?p }',
    expect:{ vars:['propertyShapes'], rows:[['1']] } },

  { file:'on.shapes.nt', off:false, verdict:null, inst:true,
    lead:'One number differs anywhere in either report.',
    cap:'The size of the shapes graph: seven triples against six. That is the whole observable difference between a shape that checks three releases and one that waves them through — and a triple count changes for a hundred innocent reasons.',
    q:'SELECT (COUNT(*) AS ?triples) WHERE { ?s ?p ?o }',
    expect:{ vars:['triples'], rows:[['6']] } },
]
</script>

<template>
<StepFigure :steps="STEPS" :prefixes="PRE" viewBox="0 0 760 264"
            out-title="WHAT THE NAMED FILE HOLDS">
  <template #stage="{ step }">
    <!-- the shapes graph, with or without the one extra line -->
    <rect x="20" y="22" width="382" height="104" rx="9" class="wo2-card"/>
    <text x="36" y="40" class="wo2-h" style="text-anchor:start">SHAPES</text>
    <text x="36" y="58" class="wo2-l" style="text-anchor:start">{{ SHAPE[0] }}</text>
    <text x="36" y="73" class="wo2-l" style="text-anchor:start">{{ SHAPE[1] }}</text>
    <text v-if="step.off" x="36" y="88" class="wo2-off" style="text-anchor:start">{{ OFF_LINE }}</text>
    <text :x="36" :y="step.off ? 103 : 88" class="wo2-l" style="text-anchor:start">{{ SHAPE[2] }}</text>
    <text :x="36" :y="step.off ? 118 : 103" class="wo2-l" style="text-anchor:start">{{ SHAPE[3] }}</text>

    <!-- the data, which never changes -->
    <rect x="418" y="22" width="322" height="104" rx="9" class="wo2-card"/>
    <text x="434" y="40" class="wo2-h" style="text-anchor:start">DATA — UNCHANGED THROUGHOUT</text>
    <g v-for="(r, i) in ['ex:r1', 'ex:r2', 'ex:r3']" :key="r">
      <text x="434" :y="62 + i * 19" class="wo2-d" style="text-anchor:start">{{ r }} a ex:Release</text>
      <text x="724" :y="62 + i * 19" class="wo2-dn" style="text-anchor:end">no version</text>
    </g>

    <!-- the verdict, which does -->
    <rect x="20" y="140" width="382" height="56" rx="9" :class="['wo2-v', step.verdict]"/>
    <text x="36" y="164" :class="['wo2-vt', step.verdict]" style="text-anchor:start">
      {{ step.verdict === 'conforms' ? 'CONFORMS' : step.verdict === 'violations' ? 'VIOLATIONS' : '—' }}
    </text>
    <text x="36" y="184" class="wo2-vn" style="text-anchor:start">
      {{ step.verdict === 'conforms' ? '3 focus nodes · 0 results · next: checkpoint'
       : step.verdict === 'violations' ? '3 focus nodes · 3 results · one per release'
       : 'not run yet' }}
    </text>

    <!-- and the instruments, which do not -->
    <rect x="418" y="140" width="322" height="56" rx="9" :class="['wo2-i', { on: step.inst }]"/>
    <template v-if="step.inst">
      <text x="434" y="162" class="wo2-ik" style="text-anchor:start">pgrdf_shapes — both graphs</text>
      <text x="434" y="182" class="wo2-iv" style="text-anchor:start">1 targeted · 1 property · 0 untargeted</text>
    </template>
    <text v-else x="579" y="173" class="wo2-in">what the instruments say — ahead</text>

    <rect x="20" y="208" width="720" height="44" rx="9" :class="['wo2-s', { on: step.inst }]"/>
    <text x="36" y="236" class="wo2-sk" style="text-anchor:start">the only number that differs anywhere</text>
    <text x="724" y="236" :class="['wo2-sv', { on: step.off }]" style="text-anchor:end">shapes_triples {{ step.off ? 7 : 6 }}</text>
  </template>
</StepFigure>
</template>

<style scoped>
:deep(.wo2-card){fill:var(--pg-card);stroke:var(--pg-rule2);stroke-width:1.2}
:deep(.wo2-h){font:650 9px var(--vp-font-family-base);letter-spacing:.1em;fill:var(--pg-dim)}
:deep(.wo2-l){font:400 11px var(--vp-font-family-mono);fill:var(--pg-body)}
:deep(.wo2-off){font:650 11px var(--vp-font-family-mono);fill:var(--pg-err)}
:deep(.wo2-d){font:400 11px var(--vp-font-family-mono);fill:var(--pg-body)}
:deep(.wo2-dn){font:400 10px var(--vp-font-family-mono);fill:var(--pg-dim)}

:deep(.wo2-v){fill:var(--pg-bg2);stroke:var(--pg-rule2);stroke-width:1.2;transition:all .3s}
:deep(.wo2-v.conforms){stroke:var(--pg-err);stroke-width:2;fill:rgba(177,58,58,.07)}
:deep(.wo2-v.violations){stroke:var(--pg-shipped);stroke-width:1.6}
:deep(.wo2-vt){font:700 19px var(--vp-font-family-mono);fill:var(--pg-dim);transition:fill .3s}
:deep(.wo2-vt.conforms){fill:var(--pg-err)}
:deep(.wo2-vt.violations){fill:var(--pg-shipped)}
:deep(.wo2-vn){font:400 10.5px var(--vp-font-family-mono);fill:var(--pg-label)}

:deep(.wo2-i){fill:none;stroke:var(--pg-rule2);stroke-width:1;stroke-dasharray:4 4;transition:all .3s}
:deep(.wo2-i.on){fill:var(--pg-card);stroke-dasharray:none}
:deep(.wo2-ik){font:650 10px var(--vp-font-family-mono);fill:var(--pg-dim)}
:deep(.wo2-iv){font:650 12px var(--vp-font-family-mono);fill:var(--pg-fg)}
:deep(.wo2-in){font:400 10.5px var(--vp-font-family-mono);fill:var(--pg-dim);text-anchor:middle}

:deep(.wo2-s){fill:none;stroke:var(--pg-rule2);stroke-width:1;stroke-dasharray:4 4;transition:all .3s}
:deep(.wo2-s.on){fill:var(--pg-bg2);stroke-dasharray:none}
:deep(.wo2-sk){font:400 11px var(--vp-font-family-mono);fill:var(--pg-label)}
:deep(.wo2-sv){font:700 14px var(--vp-font-family-mono);fill:var(--pg-dim);transition:fill .3s}
:deep(.wo2-sv.on){fill:var(--pg-err)}
</style>
