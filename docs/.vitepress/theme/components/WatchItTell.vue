<script setup>
// Five objects on one predicate. Four of them print the characters 4 and 2 and
// nothing else, and no two of them are the same term. Every exact-match query
// here finds exactly one, which is the whole lesson: in RDF a literal is a
// triple of lexical form, datatype and language tag, and printing drops two
// thirds of that.
import StepFigure from './StepFigure.vue'

const PRE = `PREFIX ex:  <http://example.org/>
PREFIX xsd: <http://www.w3.org/2001/XMLSchema#>
`

// what is actually on each line of lit.nt, beside what a screen shows you
const TERMS = [
  { id:'a', s:'ex:a', written:'"42"',                  kind:'lit', dt:'xsd:string  (implied)', prints:'42' },
  { id:'b', s:'ex:b', written:'"42"^^xsd:integer',     kind:'lit', dt:'xsd:integer',           prints:'42' },
  { id:'c', s:'ex:c', written:'"42"^^xsd:decimal',     kind:'lit', dt:'xsd:decimal',           prints:'42' },
  { id:'d', s:'ex:d', written:'"42"@en',               kind:'lit', dt:'rdf:langString  @en',   prints:'42' },
  { id:'e', s:'ex:e', written:'ex:42',                 kind:'iri', dt:'not a literal at all',  prints:'ex:42' },
]

const iri = (s) => 'http://example.org/' + s
const STEPS = [
  { file:'lit.nt', hit:['a','b','c','d','e'],
    lead:'One predicate, five objects.',
    cap:'Every one of them is a different term. Four print as the characters 4 and 2; the fifth is not a literal at all. Nothing on a screen tells them apart.',
    q:'SELECT ?s WHERE { ?s ex:value ?v } ORDER BY ?s',
    expect:{ vars:['s'], rows:[[iri('a')],[iri('b')],[iri('c')],[iri('d')],[iri('e')]] } },

  { file:'lit.nt', hit:['a'],
    lead:'Ask for "42".',
    cap:'A bare quoted string is typed xsd:string whether you write that or not. It matches one row — not the integer beside it, which holds the same two characters.',
    q:'SELECT ?s WHERE { ?s ex:value "42" } ORDER BY ?s',
    expect:{ vars:['s'], rows:[[iri('a')]] } },

  { file:'lit.nt', hit:['b'],
    lead:'Ask for the integer.',
    cap:'One row again, and a different one. This is the query somebody writes after the last one returned something unexpected — and it will not find the decimal either.',
    q:'SELECT ?s WHERE { ?s ex:value "42"^^xsd:integer } ORDER BY ?s',
    expect:{ vars:['s'], rows:[[iri('b')]] } },

  { file:'lit.nt', hit:['d'],
    lead:'Ask for the English one.',
    cap:'A language tag makes a different term again. "42"@en and "42"@en-GB are two terms, and neither is "42". Tags are for text, and a number carrying one is usually a loading mistake nobody has noticed.',
    q:'SELECT ?s WHERE { ?s ex:value "42"@en } ORDER BY ?s',
    expect:{ vars:['s'], rows:[[iri('d')]] } },

  { file:'lit.nt', hit:['a','b','c','d'],
    lead:'Ask what they look like instead.',
    cap:'STR() throws away the datatype and the tag and compares what is left. Four rows — every literal here, and only now do they come back together. The fifth stays out, because it was never a literal.',
    q:'SELECT ?s WHERE { ?s ex:value ?v FILTER(STR(?v) = "42") } ORDER BY ?s',
    expect:{ vars:['s'], rows:[[iri('a')],[iri('b')],[iri('c')],[iri('d')]] } },

  { file:'lit.nt', hit:['a','b','c','d'],
    lead:'Four literals and one resource.',
    cap:'ex:42 is a name for a thing. It is not the number 42, it has no datatype, and no amount of quoting will make the two meet. A graph that mixes the two has two vocabularies in one column.',
    q:'SELECT (COUNT(*) AS ?literals) WHERE { ?s ex:value ?v FILTER(isLiteral(?v)) }',
    expect:{ vars:['literals'], rows:[['4']] } },
]

const RY = 62, RH = 46
</script>

<template>
<StepFigure :steps="STEPS" :prefixes="PRE" viewBox="0 0 760 320"
            out-title="ASKED OF lit.nt, HERE">
  <template #stage="{ step }">
    <text x="26"  y="40" class="wt2-h" style="text-anchor:start">ON THE LINE</text>
    <text x="398" y="40" class="wt2-h" style="text-anchor:start">ITS TYPE</text>
    <text x="734" y="40" class="wt2-h" style="text-anchor:end">PRINTS AS</text>

    <g v-for="(t, i) in TERMS" :key="t.id" :class="{ on: step.hit.includes(t.id) }" class="wt2-row">
      <rect x="18" :y="RY + i * RH" width="724" :height="RH - 6" rx="8" class="wt2-bg"/>
      <text x="32" :y="RY + i * RH + 27" class="wt2-s" style="text-anchor:start">{{ t.s }}</text>
      <text x="92" :y="RY + i * RH + 27" :class="['wt2-w', t.kind]" style="text-anchor:start">{{ t.written }}</text>
      <text x="398" :y="RY + i * RH + 27" class="wt2-dt" style="text-anchor:start">{{ t.dt }}</text>
      <text x="734" :y="RY + i * RH + 27" :class="['wt2-p', t.kind]" style="text-anchor:end">{{ t.prints }}</text>
    </g>
  </template>
</StepFigure>
</template>

<style scoped>
:deep(.wt2-h){font:650 9.5px var(--vp-font-family-base);letter-spacing:.1em;
  text-transform:uppercase;fill:var(--pg-dim)}
:deep(.wt2-row){transition:opacity .3s}
:deep(.wt2-bg){fill:transparent;stroke:var(--pg-rule);stroke-width:1;transition:all .3s}
:deep(.wt2-row.on .wt2-bg){fill:var(--pg-card);stroke:var(--pg-accent);stroke-width:1.6}
:deep(.wt2-row:not(.on)){opacity:.34}
:deep(.wt2-s){font:400 11.5px var(--vp-font-family-mono);fill:var(--pg-dim)}
:deep(.wt2-w){font:600 13px var(--vp-font-family-mono)}
:deep(.wt2-w.lit){fill:var(--pg-t-lit)}
:deep(.wt2-w.iri){fill:var(--pg-t-class)}
:deep(.wt2-row.on .wt2-w.lit){fill:var(--pg-fg)}
:deep(.wt2-dt){font:400 11.5px var(--vp-font-family-mono);fill:var(--pg-label)}
:deep(.wt2-p){font:650 14px var(--vp-font-family-mono);fill:var(--pg-body)}
:deep(.wt2-p.iri){fill:var(--pg-t-class);font-size:12px}
</style>
