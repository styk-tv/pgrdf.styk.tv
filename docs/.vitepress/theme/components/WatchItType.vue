<script setup>
// Five releases, five versions, and every version is the number five. One of
// them conforms to sh:datatype xsd:integer; the counts you get back depend on
// which engine read the bytes, because a typed literal is three things and
// engines differ on which of the three they keep.
//
// Left column of dots: pgRDF 0.6.44, measured on the bench. Right column: the
// same query, asked in the reader's browser by ontosys 0.22.4 over the same
// published file. Where the dots stop lining up is the whole point.
import StepFigure from './StepFigure.vue'

const PRE = `PREFIX sh: <http://www.w3.org/ns/shacl#>
PREFIX ex: <http://example.org/>
PREFIX xsd: <http://www.w3.org/2001/XMLSchema#>
`

// As written in dt.data.nt — all five print as the number five, give or take a
// leading zero and a spelling.
const ROWS = [
  { id: 'ex:r1', lit: '"5"' },
  { id: 'ex:r2', lit: '"5"^^xsd:integer' },
  { id: 'ex:r3', lit: '"5"^^xsd:int' },
  { id: 'ex:r4', lit: '"05"^^xsd:integer' },
  { id: 'ex:r5', lit: '"five"^^xsd:integer' },
]

const DIVERGE = 'answered here, over the same bytes, by an engine that canonicalises typed literals on load,'

const STEPS = [
  // ── the two engines agree about what is in the file ──────────────────────
  { file:'dt.data.nt', dt:'xsd:integer', band:'count', pg:'5', on:'5',
    pgHit:[0,1,2,3,4], onHit:[0,1,2,3,4], fuse:false,
    lead:'Five releases. Every one states a version. Every version is five.',
    cap:'Ten triples, 996 bytes, and nothing ambiguous about it: both engines count five releases carrying a version. That is the last number on this page they agree on until the end.',
    q:'SELECT (COUNT(*) AS ?stated) WHERE { ?r a ex:Release ; ex:version ?v }',
    expect:{ vars:['stated'], rows:[['5']] } },

  // ── the shape judges, and three of five fail for three different reasons ─
  { file:'dt.integer.nt', dt:'xsd:integer', band:'verdict', verdict:'violations',
    results:'3', ms:'2.666',
    pgHit:[1,3], onHit:[1,3], fuse:false, mark:'shacl',
    lead:'One property shape. sh:datatype xsd:integer.',
    cap:'Five focus nodes, three results. ex:r1 carries no datatype, so it is a string. ex:r3 carries a different IRI. ex:r5 carries the right IRI over a lexical form that is not a number. Three failures, three distinct reasons, one identical message: Expected Datatype: xsd:integer.',
    q:'SELECT ?declared WHERE { ?s sh:datatype ?declared }',
    expect:{ vars:['declared'], rows:[['http://www.w3.org/2001/XMLSchema#integer']] } },

  // ── and now the engines part company ─────────────────────────────────────
  { file:'dt.data.nt', dt:'xsd:integer', band:'count', pg:'5', on:'3', ck: DIVERGE,
    pgHit:[0,1,2,3,4], onHit:[0,1,4], fuse:true,
    lead:'Count the distinct values. One engine says five, the other says three.',
    cap:'pgRDF keeps all five literals apart, because RDF says two literals are the same term only when the lexical form AND the datatype IRI match character for character. ontosys folded ex:r2, ex:r3 and ex:r4 into one term when it loaded the file. Neither is lying. They stored different things.',
    q:'SELECT (COUNT(DISTINCT ?v) AS ?terms) WHERE { ?r ex:version ?v }',
    expect:{ vars:['terms'], rows:[['3']] } },

  { file:'dt.data.nt', dt:'xsd:integer', band:'count', pg:'1', on:'3', ck: DIVERGE,
    pgHit:[1], onHit:[1,2,3], fuse:true,
    lead:'Ask for the number five. One answers; three answer.',
    cap:'A triple pattern matches terms, not values — so on the bench, exactly one of five releases is found by the literal 5. In the browser, three are, because three became the same term on load. The same query, the same file, a threefold difference in what comes back.',
    q:'SELECT (COUNT(*) AS ?exact) WHERE { ?r ex:version 5 }',
    expect:{ vars:['exact'], rows:[['3']] } },

  { file:'dt.data.nt', dt:'xsd:integer', band:'count', pg:'2', on:'1', ck: DIVERGE,
    pgHit:[0,2], onHit:[0], fuse:true, mark:'guard',
    lead:'Write the datatype check yourself, in SPARQL, and it is not the same check.',
    cap:'The shape found three bad versions. This filter finds two on the bench and one in the browser, and neither number is three. What it cannot see is ex:r5, whose datatype IRI is exactly xsd:integer and whose value is the word five. A hand-rolled guard tests the IRI. sh:datatype tests the IRI and the lexical form.',
    q:'SELECT (COUNT(*) AS ?wrongType) WHERE { ?r ex:version ?v FILTER(datatype(?v) != xsd:integer) }',
    expect:{ vars:['wrongType'], rows:[['1']] } },

  // ── one IRI changed in the shape, and the survivors swap ─────────────────
  { file:'dt.int.nt', dt:'xsd:int', band:'verdict', verdict:'violations',
    results:'4', ms:'2.106',
    pgHit:[2], onHit:[2], fuse:false, mark:'shacl',
    lead:'Change one IRI in the shape. Four of the five now fail.',
    cap:'xsd:int instead of xsd:integer — three characters — and the only release that conforms is the one that failed first. The data did not move. No migration ran. The set of releases your pipeline accepts is now disjoint from the set it accepted a moment ago.',
    q:'SELECT ?declared WHERE { ?s sh:datatype ?declared }',
    expect:{ vars:['declared'], rows:[['http://www.w3.org/2001/XMLSchema#int']] } },
]

const RY = (i) => 64 + i * 21
</script>

<template>
<StepFigure :steps="STEPS" :prefixes="PRE" viewBox="0 0 760 296"
            out-title="WHAT THIS BROWSER READ BACK">
  <template #stage="{ step }">
    <!-- ── the data: one file, five rows, two columns of dots ────────────── -->
    <rect x="20" y="22" width="470" height="148" rx="9" class="dty-card"/>
    <text x="36" y="40" class="dty-h" style="text-anchor:start">DATA — 996 BYTES, NEVER EDITED</text>
    <text x="300" y="40" class="dty-ch" style="text-anchor:middle">pgRDF</text>
    <text x="352" y="40" class="dty-ch" style="text-anchor:middle">here</text>

    <!-- ontosys folded r2-r4 into one term on load; bracket the three it fused.
         This is a statement about what the browser STORED, not about the count,
         so it stands on every diverging step whether those dots are lit or not. -->
    <path v-if="step.fuse" :d="`M 360 ${RY(1) - 8} h 7 v ${RY(3) - RY(1) + 14} h -7`"
          class="dty-fuse"/>
    <text v-if="step.fuse" x="376" :y="RY(2) - 8" class="dty-fn" style="text-anchor:start">ONE TERM</text>
    <text v-if="step.fuse" x="376" :y="RY(2) + 3" class="dty-fn q" style="text-anchor:start">in this browser:</text>
    <text v-if="step.fuse" x="376" :y="RY(2) + 14" class="dty-fn q" style="text-anchor:start">xsd:int promoted,</text>
    <text v-if="step.fuse" x="376" :y="RY(2) + 25" class="dty-fn q" style="text-anchor:start">"05" rewritten "5"</text>

    <g v-for="(r, i) in ROWS" :key="r.id">
      <text x="36" :y="RY(i)" class="dty-id" style="text-anchor:start">{{ r.id }}</text>
      <text x="92" :y="RY(i)" :class="['dty-lit', { dim: !step.pgHit.includes(i) && !step.onHit.includes(i) }]"
            style="text-anchor:start">{{ r.lit }}</text>
      <circle cx="300" :cy="RY(i) - 4" r="4.5"
              :class="['dty-dot', step.mark, { on: step.pgHit.includes(i) }]"/>
      <circle cx="352" :cy="RY(i) - 4" r="4.5"
              :class="['dty-dot', step.mark, { on: step.onHit.includes(i) }]"/>
    </g>

    <!-- ── the shape, whose one IRI is the only thing that ever changes ──── -->
    <rect x="506" y="22" width="234" height="80" rx="9" class="dty-card"/>
    <text x="522" y="40" class="dty-h" style="text-anchor:start">SHAPE</text>
    <text x="522" y="60" class="dty-s" style="text-anchor:start">sh:targetClass ex:Release</text>
    <text x="522" y="76" class="dty-s" style="text-anchor:start">sh:path ex:version</text>
    <text x="522" y="93" class="dty-s hi" style="text-anchor:start">sh:datatype {{ step.dt }}</text>

    <!-- ── what came of it: a bench verdict, or two counts side by side ──── -->
    <rect x="506" y="114" width="234" height="56" rx="9"
          :class="['dty-v', step.band === 'verdict' ? step.verdict : 'quiet']"/>
    <template v-if="step.band === 'verdict'">
      <text x="623" y="137" class="dty-vk" style="text-anchor:middle">VIOLATIONS</text>
      <text x="623" y="156" class="dty-vn" style="text-anchor:middle">5 focus nodes · {{ step.results }} results · {{ step.ms }} ms</text>
    </template>
    <template v-else>
      <text x="623" y="137" class="dty-vk quiet" style="text-anchor:middle">NOT A JUDGMENT</text>
      <text x="623" y="156" class="dty-vn" style="text-anchor:middle">a count, asked of each engine in turn</text>
    </template>

    <!-- ── the two readings ──────────────────────────────────────────────── -->
    <rect x="20" y="184" width="720" height="92" rx="9"
          :class="['dty-band', { split: step.band === 'count' && step.pg !== step.on }]"/>

    <template v-if="step.band === 'count'">
      <text x="200" y="210" class="dty-bh" style="text-anchor:middle">pgRDF 0.6.44 — IN THE DATABASE</text>
      <text x="200" y="250" class="dty-big" style="text-anchor:middle">{{ step.pg }}</text>
      <text x="560" y="210" class="dty-bh" style="text-anchor:middle">ontosys 0.22.4 — IN THIS BROWSER</text>
      <text x="560" y="250" class="dty-big" style="text-anchor:middle">{{ step.on }}</text>
      <line x1="380" y1="196" x2="380" y2="264" class="dty-div"/>
      <text x="380" :y="232" :class="['dty-op', { split: step.pg !== step.on }]"
            style="text-anchor:middle">{{ step.pg === step.on ? '=' : '≠' }}</text>
      <text x="380" y="268" class="dty-opn" style="text-anchor:middle">{{ step.pg === step.on
        ? 'the same answer, both sides'
        : 'the same question, two answers' }}</text>
    </template>

    <template v-else>
      <text x="380" y="210" class="dty-bh" style="text-anchor:middle">THE SET THAT CONFORMS</text>
      <g v-for="(r, i) in ROWS" :key="'b' + r.id">
        <rect :x="50 + i * 134" y="222" width="124" height="38" rx="7"
              :class="['dty-chip', { pass: step.pgHit.includes(i) }]"/>
        <text :x="112 + i * 134" y="240" class="dty-cid" style="text-anchor:middle">{{ r.id }}</text>
        <text :x="112 + i * 134" y="253" class="dty-cv" style="text-anchor:middle">{{
          step.pgHit.includes(i) ? 'conforms' : 'violation' }}</text>
      </g>
    </template>
  </template>
</StepFigure>
</template>

<style scoped>
:deep(.dty-card){fill:var(--pg-card);stroke:var(--pg-rule2);stroke-width:1.2}
:deep(.dty-h){font:650 9px var(--vp-font-family-base);letter-spacing:.1em;fill:var(--pg-dim)}
:deep(.dty-ch){font:650 9px var(--vp-font-family-base);letter-spacing:.06em;fill:var(--pg-dim)}
:deep(.dty-id){font:650 11px var(--vp-font-family-mono);fill:var(--pg-fg)}
:deep(.dty-lit){font:400 11px var(--vp-font-family-mono);fill:var(--pg-body);transition:opacity .4s}
:deep(.dty-lit.dim){opacity:.34}
:deep(.dty-s){font:400 10.5px var(--vp-font-family-mono);fill:var(--pg-body)}
:deep(.dty-s.hi){font-weight:650;fill:var(--pg-accent)}

:deep(.dty-dot){fill:var(--pg-bg2);stroke:var(--pg-rule2);stroke-width:1.4;transition:fill .45s,stroke .45s}
:deep(.dty-dot.on){fill:var(--pg-accent);stroke:var(--pg-accent)}
:deep(.dty-dot.shacl.on){fill:var(--pg-shipped);stroke:var(--pg-shipped)}
:deep(.dty-dot.guard.on){fill:var(--pg-err);stroke:var(--pg-err)}

:deep(.dty-fuse){fill:none;stroke:var(--pg-accent);stroke-width:1.4}
:deep(.dty-fn){font:650 8.5px var(--vp-font-family-mono);fill:var(--pg-accent);letter-spacing:.04em}
:deep(.dty-fn.q){font-weight:400;fill:var(--pg-dim);letter-spacing:0}

:deep(.dty-v){fill:var(--pg-bg2);stroke:var(--pg-rule2);stroke-width:1.2;transition:all .3s}
:deep(.dty-v.violations){stroke:var(--pg-err);stroke-width:1.6;fill:rgba(177,58,58,.07)}
:deep(.dty-vk){font:700 13px var(--vp-font-family-mono);fill:var(--pg-err);letter-spacing:.08em}
:deep(.dty-vk.quiet){font-weight:650;font-size:11px;fill:var(--pg-dim);letter-spacing:.06em}
:deep(.dty-vn){font:400 9.5px var(--vp-font-family-mono);fill:var(--pg-label)}

:deep(.dty-band){fill:var(--pg-card);stroke:var(--pg-rule2);stroke-width:1.2;transition:stroke .5s,stroke-width .5s}
:deep(.dty-band.split){stroke:var(--pg-accent);stroke-width:1.8}
:deep(.dty-bh){font:650 9.5px var(--vp-font-family-base);letter-spacing:.1em;fill:var(--pg-dim)}
:deep(.dty-big){font:700 30px var(--vp-font-family-mono);fill:var(--pg-fg)}
:deep(.dty-div){stroke:var(--pg-rule2);stroke-width:1}
:deep(.dty-op){font:700 20px var(--vp-font-family-mono);fill:var(--pg-dim);transition:fill .45s}
:deep(.dty-op.split){fill:var(--pg-accent)}
:deep(.dty-opn){font:400 9.5px var(--vp-font-family-mono);fill:var(--pg-dim)}

:deep(.dty-chip){fill:var(--pg-bg2);stroke:var(--pg-err);stroke-width:1.2;transition:all .45s}
:deep(.dty-chip.pass){fill:rgba(45,122,74,.10);stroke:var(--pg-shipped);stroke-width:1.6}
:deep(.dty-cid){font:650 11px var(--vp-font-family-mono);fill:var(--pg-fg)}
:deep(.dty-cv){font:400 9px var(--vp-font-family-base);fill:var(--pg-dim)}
</style>
