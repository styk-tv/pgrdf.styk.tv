<script setup>
// Two files. Not the same bytes, not even after the engine sorts them into
// canonical form — and the same graph, provably. Three digests are computed
// over these two files and they do not agree with each other, because they
// were never answering the same question. Only one of them is allowed to say
// "the same graph", and it is not the one most pipelines reach for.
import StepFigure from './StepFigure.vue'

const PRE = `PREFIX ex:   <http://example.org/>
PREFIX foaf: <http://xmlns.com/foaf/0.1/>
`

// The two files exactly as they are published under /graphs/, prefixed here
// only so they fit. Order differs; one token differs; nothing else does.
const FILE_A = [
  'ex:alice foaf:name "Alice" .',
  'ex:alice foaf:knows _:b0 .',
  '_:b0 foaf:name "Carol" .',
  '_:b0 ex:worksOn ex:apollo .',
  'ex:bob foaf:name "Bob" .',
  'ex:bob foaf:knows ex:alice .',
  'ex:alice ex:worksOn ex:apollo .',
]
const FILE_B = [
  'ex:bob foaf:knows ex:alice .',
  '_:zz9 ex:worksOn ex:apollo .',
  'ex:alice ex:worksOn ex:apollo .',
  'ex:alice foaf:knows _:zz9 .',
  'ex:bob foaf:name "Bob" .',
  '_:zz9 foaf:name "Carol" .',
  'ex:alice foaf:name "Alice" .',
]
// which lines carry the blank node — the only token that differs between them
const BLANK_A = [1, 2, 3]
const BLANK_B = [1, 3, 5]

// Measured on the bench, 2026-12-21, by importing these exact bytes and
// calling fingerprint. Shown truncated; the method label is the point.
const DIGESTS = [
  { id:'bytes', m:'sha256-of-canonical-ntriples',
    a:'92a13104d1d9b12a…', b:'21e6dacb0c7f2ab7…',
    verdict:'DIFFERENT', tone:'no',
    note:'correct about the bytes' },
  { id:'ident', m:'rdfc-1.0-sha256',
    a:'bace30fe3800a39d…', b:'bace30fe3800a39d…',
    verdict:'EQUAL — proof', tone:'ok',
    note:'the same graph, proven' },
  { id:'fd1',   m:'pgrdf-fd1-sha256',
    a:'1ce152e30e641967…', b:'1ce152e30e641967…',
    verdict:'equal — evidence only', tone:'ev',
    note:'cannot prove sameness' },
]

const lit = (s, which) => s.lit === 'both' || s.lit === which

const STEPS = [
  { file:'same.a.nt', lit:'a', rows:0,
    lead:'Seven triples.',
    cap:'File A, as it is published on this site. One of its three subjects has no name of its own — it is a blank node, written here _:b0.',
    q:'SELECT (COUNT(*) AS ?triples) WHERE { ?s ?p ?o }',
    expect:{ vars:['triples'], rows:[['7']] } },

  { file:'same.b.nt', lit:'b', rows:0,
    lead:'Seven again, shuffled.',
    cap:'File B holds the same seven statements in a different order, and calls the blank node _:zz9 instead. Nobody chose either label to mean anything; a parser invents them.',
    q:'SELECT (COUNT(*) AS ?triples) WHERE { ?s ?p ?o }',
    expect:{ vars:['triples'], rows:[['7']] } },

  { file:'same.a.nt', lit:'both', rows:0,
    lead:'The same three names.',
    cap:'Asked of A. Ask B and the rows come back in the same order, because the order of lines in a file is not a property of the graph the file describes.',
    q:'SELECT ?n WHERE { ?s foaf:name ?n } ORDER BY ?n',
    expect:{ vars:['n'], rows:[['Alice'],['Bob'],['Carol']] } },

  { file:'same.b.nt', lit:'both', rows:0,
    lead:'The same answer to the same question.',
    cap:'Does Alice know someone called Carol? B says yes, through a node whose label differs from A\'s. The label never enters the question, so it cannot change the answer.',
    q:'ASK { ex:alice foaf:knows ?x . ?x foaf:name "Carol" }',
    expect:{ ask:true } },

  { file:'same.b.nt', lit:'both', rows:1,
    lead:'Now compare the files.',
    cap:'Export both in canonical form — byte-sorted, every line in one fixed shape — and the digests STILL differ. 493 bytes against 490: exactly the three extra characters in _:zz9. A byte digest is answering a question about files, and it is answering it correctly.',
    q:'ASK { ?x foaf:name "Carol" FILTER(isBlank(?x)) }',
    expect:{ ask:true } },

  { file:'same.a.nt', lit:'both', rows:3,
    lead:'Three subjects, two files, one graph.',
    cap:'The identity digest ignores the labels and hashes the structure the labels stand in. Equal under this method is a proof, not a hint — the verdict is ISOMORPHIC. The third digest agrees, but is only ever evidence: unequal would prove difference, equal proves nothing.',
    q:'SELECT (COUNT(DISTINCT ?s) AS ?subjects) WHERE { ?s ?p ?o }',
    expect:{ vars:['subjects'], rows:[['3']] } },
]

const CW = 352, CX = { a: 14, b: 394 }
const LY = 56, LH = 17
</script>

<template>
<StepFigure :steps="STEPS" :prefixes="PRE" viewBox="0 0 760 350"
            out-title="ASKED OF THE FILE NAMED BELOW">
  <template #stage="{ step }">
    <!-- the two files, side by side -->
    <g v-for="w in ['a','b']" :key="w">
      <rect :x="CX[w]" y="14" :width="CW" height="152" rx="9"
            class="wx-card" :class="{ on: lit(step, w) }"/>
      <text :x="CX[w] + 13" y="36" class="wx-name" style="text-anchor:start">{{ w === 'a' ? 'same.a.nt' : 'same.b.nt' }}</text>
      <text :x="CX[w] + CW - 13" y="36" class="wx-size" style="text-anchor:end">{{ w === 'a' ? '490 bytes' : '493 bytes' }}</text>
      <text v-for="(l, i) in (w === 'a' ? FILE_A : FILE_B)" :key="i"
            :x="CX[w] + 13" :y="LY + i * LH" class="wx-line"
            :class="{ bl: (w === 'a' ? BLANK_A : BLANK_B).includes(i) }"
            style="text-anchor:start">{{ l }}</text>
    </g>

    <!-- three digests over those two files, each one labelled with its method -->
    <g v-for="(d, i) in DIGESTS" :key="d.id"
       :class="['wx-row', d.tone]" :opacity="step.rows > i ? 1 : 0.13">
      <rect x="14" :y="188 + i * 52" width="732" height="44" rx="8" class="wx-rbg"/>
      <text x="28" :y="206 + i * 52" class="wx-m" style="text-anchor:start">{{ d.m }}</text>
      <text x="28" :y="222 + i * 52" class="wx-n" style="text-anchor:start">{{ d.note }}</text>
      <text x="330" :y="215 + i * 52" class="wx-d" style="text-anchor:start">A {{ d.a }}</text>
      <text x="330" :y="228 + i * 52" class="wx-d" style="text-anchor:start">B {{ d.b }}</text>
      <text x="732" :y="219 + i * 52" class="wx-v" style="text-anchor:end">{{ d.verdict }}</text>
    </g>
  </template>
</StepFigure>
</template>

<style scoped>
:deep(.wx-card){fill:var(--pg-card);stroke:var(--pg-rule2);stroke-width:1;
  transition:stroke .3s,fill .3s}
:deep(.wx-card.on){stroke:var(--pg-accent);stroke-width:1.6}
:deep(.wx-name){font:650 12px var(--vp-font-family-mono);fill:var(--pg-fg)}
:deep(.wx-size){font:400 11px var(--vp-font-family-mono);fill:var(--pg-dim)}
:deep(.wx-line){font:400 11px var(--vp-font-family-mono);fill:var(--pg-body)}
/* the one token that differs between the two files */
:deep(.wx-line.bl){fill:var(--pg-accent);font-weight:600}

:deep(.wx-rbg){fill:var(--pg-card);stroke:var(--pg-rule);stroke-width:1}
:deep(.wx-row){transition:opacity .35s}
:deep(.wx-m){font:600 11px var(--vp-font-family-mono);fill:var(--pg-label)}
:deep(.wx-n){font:400 10px var(--vp-font-family-base);fill:var(--pg-dim)}
:deep(.wx-d){font:400 10.5px var(--vp-font-family-mono);fill:var(--pg-body)}
:deep(.wx-v){font:650 11.5px var(--vp-font-family-base);letter-spacing:.03em}
:deep(.wx-row.no  .wx-v){fill:var(--pg-err)}
:deep(.wx-row.no  .wx-rbg){stroke:var(--pg-err)}
:deep(.wx-row.ok  .wx-v){fill:var(--pg-shipped)}
:deep(.wx-row.ok  .wx-rbg){stroke:var(--pg-shipped);stroke-width:1.6}
:deep(.wx-row.ev  .wx-v){fill:var(--pg-measured)}
:deep(.wx-row.ev  .wx-rbg){stroke:var(--pg-rule2)}
</style>
