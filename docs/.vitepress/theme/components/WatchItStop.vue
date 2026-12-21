<script setup>
// Three rows come back. All three are true. The set they came from is not the
// set you asked about, and nothing in the payload says which one you got.
// Every row is evidence; the collection is the claim, and the collection is
// what got cut.
import StepFigure from './StepFigure.vue'

const PRE = `PREFIX ex: <http://example.org/>\n`

const PEOPLE = [
  { id:'amara', p:'apollo'   }, { id:'bo',   p:'apollo'   }, { id:'cai',  p:'apollo'   },
  { id:'dara',  p:'borealis' }, { id:'evan', p:'borealis' }, { id:'fen',  p:'cygnus'   },
  { id:'gita',  p:'cygnus'   }, { id:'hugo', p:'draco'    }, { id:'iris', p:'draco'    },
]
const PROJ = { apollo:0, borealis:1, cygnus:2, draco:3 }
const COL = 3, CW = 228, CH = 50, GX = 20, GY = 54, GAP = 8

const pos = (i) => ({ x: GX + (i % COL) * (CW + GAP), y: GY + Math.floor(i / COL) * (CH + GAP) })

const iri = (s) => 'http://example.org/' + s
const STEPS = [
  { file:'trunc.nt', seen:[0,1,2,3,4,5,6,7,8], projects:4, note:'the graph',
    lead:'Nine engineers, four projects.',
    cap:'This is what the graph holds. Keep it in mind — nothing below will contradict a single row of it.',
    q:'SELECT (COUNT(*) AS ?engineers) WHERE { ?s a ex:Engineer }',
    expect:{ vars:['engineers'], rows:[['9']] } },

  { file:'trunc.nt', seen:[0,1,2], projects:1, note:'what came back',
    lead:'Ask, and take the first three.',
    cap:'Three rows. Every one of them is a true statement about the graph — these people are engineers and they do work on apollo. Nothing here is wrong.',
    q:'SELECT ?s WHERE { ?s a ex:Engineer ; ex:worksOn ?p } ORDER BY ?s LIMIT 3',
    expect:{ vars:['s'], rows:[[iri('amara')],[iri('bo')],[iri('cai')]] } },

  { file:'trunc.nt', seen:[0,1,2], projects:1, note:'what came back', alarm:true,
    lead:'Now count the projects in that answer.',
    cap:'One. A report built on those three rows says every engineer works on apollo, and it can cite three true rows for it. The rows are evidence; the set is the claim, and the set is what was cut.',
    q:'SELECT (COUNT(DISTINCT ?p) AS ?projects) WHERE { SELECT ?p WHERE { ?s a ex:Engineer ; ex:worksOn ?p } ORDER BY ?s LIMIT 3 }',
    expect:{ vars:['projects'], rows:[['1']] } },

  { file:'trunc.nt', seen:[0,1,2,3,4,5,6,7,8], projects:4, note:'the graph',
    lead:'There are four.',
    cap:'The same query without the cut. No row in the short answer was false; the conclusion drawn from it was, and the two are not the same kind of mistake.',
    q:'SELECT (COUNT(DISTINCT ?p) AS ?projects) WHERE { ?s a ex:Engineer ; ex:worksOn ?p }',
    expect:{ vars:['projects'], rows:[['4']] } },

  { file:'trunc.nt', seen:[6,7,8], projects:2, note:'what came back',
    lead:'Sort the other way, get three other true rows.',
    cap:'Same query, same cut, a different answer — and this one implies two projects. The ordering decides which truth you are shown, and ordering is usually an afterthought nobody records.',
    q:'SELECT ?s WHERE { ?s a ex:Engineer ; ex:worksOn ?p } ORDER BY DESC(?s) LIMIT 3',
    expect:{ vars:['s'], rows:[[iri('iris')],[iri('hugo')],[iri('gita')]] } },

  { file:'trunc.nt', seen:[5], projects:1, note:'never in either answer',
    lead:'And fen was never in either one.',
    cap:'Ask about fen directly and the graph answers at once. Nothing was hidden and nothing failed. Both reports simply stopped before reaching her, and neither said so in the rows it returned.',
    q:'ASK { ex:fen a ex:Engineer ; ex:worksOn ex:cygnus }',
    expect:{ ask:true } },
]
</script>

<template>
<StepFigure :steps="STEPS" :prefixes="PRE" viewBox="0 0 740 260"
            out-title="ASKED OF trunc.nt, HERE">
  <template #stage="{ step }">
    <text x="20" y="32" class="ws-h" style="text-anchor:start">{{ step.note.toUpperCase() }}</text>
    <text x="720" y="32" :class="['ws-c', { alarm: step.alarm }]" style="text-anchor:end">
      {{ step.projects }} {{ step.projects === 1 ? 'project' : 'projects' }} visible
    </text>

    <g v-for="(p, i) in PEOPLE" :key="p.id" :class="['ws-cell', { on: step.seen.includes(i) }]">
      <rect :x="pos(i).x" :y="pos(i).y" :width="CW" :height="CH" rx="8" class="ws-bg"/>
      <rect :x="pos(i).x" :y="pos(i).y" width="5" :height="CH"
            :class="['ws-tab', 'p' + PROJ[p.p]]"/>
      <text :x="pos(i).x + 18" :y="pos(i).y + 22" class="ws-n" style="text-anchor:start">ex:{{ p.id }}</text>
      <text :x="pos(i).x + 18" :y="pos(i).y + 39" class="ws-p" style="text-anchor:start">ex:{{ p.p }}</text>
    </g>
  </template>
</StepFigure>
</template>

<style scoped>
:deep(.ws-h){font:650 9.5px var(--vp-font-family-base);letter-spacing:.1em;
  text-transform:uppercase;fill:var(--pg-dim)}
:deep(.ws-c){font:650 12px var(--vp-font-family-base);fill:var(--pg-label);transition:fill .3s}
:deep(.ws-c.alarm){fill:var(--pg-err)}

:deep(.ws-cell){transition:opacity .35s}
:deep(.ws-cell:not(.on)){opacity:.22}
:deep(.ws-bg){fill:var(--pg-card);stroke:var(--pg-rule);stroke-width:1;transition:stroke .3s}
:deep(.ws-cell.on .ws-bg){stroke:var(--pg-accent);stroke-width:1.5}
:deep(.ws-n){font:600 12.5px var(--vp-font-family-mono);fill:var(--pg-fg)}
:deep(.ws-p){font:400 11px var(--vp-font-family-mono);fill:var(--pg-label)}
/* one tint per project, so "how many projects" is countable by eye */
:deep(.ws-tab.p0){fill:var(--pg-t-graph)}
:deep(.ws-tab.p1){fill:var(--pg-t-shape)}
:deep(.ws-tab.p2){fill:var(--pg-t-pred)}
:deep(.ws-tab.p3){fill:var(--pg-t-class)}
</style>
