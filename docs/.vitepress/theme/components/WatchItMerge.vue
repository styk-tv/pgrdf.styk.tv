<script setup>
// Two people share an email. The email is declared inverse-functional. Under
// rdfs the graph conforms and the engine offers to freeze it. Under owl-rl the
// same nine triples become twenty-four, the two records become one identity,
// and sh:maxCount 1 fails four times over data nobody edited.
//
// The browser can only confirm what is WRITTEN — ontosys has no OWL reasoning.
// That is the point of the right-hand column: everything the database adds is
// absent from the file it added it to.
import StepFigure from './StepFigure.vue'

const PRE = `PREFIX ex: <http://example.org/>
PREFIX owl: <http://www.w3.org/2002/07/owl#>
PREFIX sh: <http://www.w3.org/ns/shacl#>
`

// What each record holds, by step. `merged` switches the view from two
// separate records to the one identity owl-rl concludes they are.
const STEPS = [
  { file:'idf.data.nt', profile:'—', merged:false, verdict:null,
    a1:['ex:name  "A. Smith"', 'ex:role  ex:approver'],
    a2:['ex:name  "Alice Smith"', 'ex:role  ex:auditor'],
    link:'', triples:'9', note:'Two rows. Two people. Nine triples.',
    lead:'Two person records. Nothing unusual about either.',
    cap:'One name each, one role each. A. Smith approves things; Alice Smith audits them. Those are different jobs held by different people, and separating them is the whole reason the roles exist.',
    q:'SELECT (COUNT(*) AS ?people) WHERE { ?p a ex:Person }',
    expect:{ vars:['people'], rows:[['2']] } },

  { file:'idf.data.nt', profile:'—', merged:false, verdict:null, mail:true,
    a1:['ex:email "a.smith@…"', 'ex:name  "A. Smith"', 'ex:role  ex:approver'],
    a2:['ex:email "a.smith@…"', 'ex:name  "Alice Smith"', 'ex:role  ex:auditor'],
    link:'', triples:'9', note:'One address, written twice.',
    lead:'They share one thing: an email address.',
    cap:'Two email triples, one distinct value. In a spreadsheet this is a duplicate to clean up later. In a graph with one more line in it, it is a statement about who these people are.',
    q:'SELECT (COUNT(DISTINCT ?e) AS ?distinctEmails) WHERE { ?p ex:email ?e }',
    expect:{ vars:['distinctEmails'], rows:[['1']] } },

  { file:'idf.data.nt', profile:'—', merged:false, verdict:null, mail:true, ifp:true,
    a1:['ex:email "a.smith@…"', 'ex:name  "A. Smith"', 'ex:role  ex:approver'],
    a2:['ex:email "a.smith@…"', 'ex:name  "Alice Smith"', 'ex:role  ex:auditor'],
    link:'', triples:'9', note:'ex:email a owl:InverseFunctionalProperty',
    lead:'And one line in the ontology, written by someone else, years ago.',
    cap:'An inverse-functional property is one whose value identifies its subject. No two things may share it. It is the correct way to model an email address, a passport number, an ISBN — and it is almost always declared far away from the data it will act on.',
    q:'SELECT (COUNT(*) AS ?declared) WHERE { ?p a owl:InverseFunctionalProperty }',
    expect:{ vars:['declared'], rows:[['1']] } },

  { file:'idf.data.nt', profile:'rdfs', merged:false, verdict:'conforms', mail:true, ifp:true,
    a1:['ex:email "a.smith@…"', 'ex:name  "A. Smith"', 'ex:role  ex:approver'],
    a2:['ex:email "a.smith@…"', 'ex:name  "Alice Smith"', 'ex:role  ex:auditor'],
    link:'', triples:'9', note:'0 inferred · conforms · next: freeze and lock',
    lead:'Reason with rdfs, and it passes.',
    cap:'Nothing inferred, nothing to report. Two focus nodes, zero results, 4.5 ms, and the engine offers the next step: checkpoint, freeze, lock. This graph is ready to be sealed as correct, and under this profile it is.',
    q:'SELECT (COUNT(*) AS ?namesOnA1) WHERE { ex:a1 ex:name ?n }',
    expect:{ vars:['namesOnA1'], rows:[['1']] } },

  { file:'idf.data.nt', profile:'owl-rl', merged:true, verdict:null, mail:true, ifp:true,
    a1:['ex:name  "A. Smith"', 'ex:name  "Alice Smith"', 'ex:role  ex:approver', 'ex:role  ex:auditor'],
    a2:['ex:name  "A. Smith"', 'ex:name  "Alice Smith"', 'ex:role  ex:approver', 'ex:role  ex:auditor'],
    link:'sameAs', triples:'24', note:'15 inferred · 4 owl:sameAs triples',
    ck:'the asserted file, which still says one name each,',
    lead:'Reason with owl-rl, and they become one person.',
    cap:'Fifteen triples appear. Four of them are owl:sameAs, closing reflexive and symmetric, and from that moment every property of one record belongs to the other. ex:a1 now holds two names. It also holds ex:approver and ex:auditor.',
    q:'SELECT (COUNT(*) AS ?namesOnA1) WHERE { ex:a1 ex:name ?n }',
    expect:{ vars:['namesOnA1'], rows:[['1']] } },

  { file:'idf.data.nt', profile:'owl-rl', merged:true, verdict:'violations', mail:true, ifp:true,
    a1:['ex:name  "A. Smith"', 'ex:name  "Alice Smith"', 'ex:role  ex:approver', 'ex:role  ex:auditor'],
    a2:['ex:name  "A. Smith"', 'ex:name  "Alice Smith"', 'ex:role  ex:approver', 'ex:role  ex:auditor'],
    link:'sameAs', triples:'24', note:'4 results · MaxCount(1) not satisfied',
    ck:'the file itself, where no owl:sameAs was ever written,',
    lead:'And the shape that passed a moment ago fails four times.',
    cap:'Same shape, same file, same two focus nodes. sh:maxCount 1 on ex:name and on ex:role, violated by both records, because both records now hold everything either of them ever held. Nobody edited a row. The profile changed.',
    q:'SELECT (COUNT(*) AS ?sameAs) WHERE { ?a owl:sameAs ?b }',
    expect:{ vars:['sameAs'], rows:[['0']] } },
]
</script>

<template>
<StepFigure :steps="STEPS" :prefixes="PRE" viewBox="0 0 760 304"
            out-title="WHAT THE PUBLISHED FILE SAYS"
            ck-label="confirmed here, in an engine that does no reasoning,">
  <template #stage="{ step }">
    <!-- ── the ontology line that does all the damage ───────────────────── -->
    <rect x="20" y="20" width="720" height="34" rx="8" :class="['wm-ont', { on: step.ifp }]"/>
    <text x="36" y="34" class="wm-oh" style="text-anchor:start">ONTOLOGY</text>
    <text x="36" y="47" :class="['wm-ol', { on: step.ifp }]" style="text-anchor:start">{{
      step.ifp ? 'ex:email a owl:InverseFunctionalProperty .' : '…' }}</text>
    <text x="724" y="41" class="wm-on" style="text-anchor:end">{{
      step.ifp ? 'no two things may share a value of ex:email' : 'not yet in play' }}</text>

    <!-- ── the two records ──────────────────────────────────────────────── -->
    <g v-for="(rec, k) in [{ id:'ex:a1', rows: step.a1, x: 20 },
                           { id:'ex:a2', rows: step.a2, x: 404 }]" :key="rec.id">
      <rect :x="rec.x" y="70" width="336" height="106" rx="9" :class="['wm-rec', { merged: step.merged }]"/>
      <text :x="rec.x + 16" y="88" class="wm-id" style="text-anchor:start">{{ rec.id }}</text>
      <text v-if="step.mail" :x="rec.x + 320" y="88" class="wm-mail" style="text-anchor:end">a.smith@example.org</text>
      <text v-for="(l, i) in rec.rows" :key="i" xml:space="preserve"
            :x="rec.x + 16" :y="108 + i * 15"
            :class="['wm-l', { add: step.merged && (i === 1 || i === 3) }]"
            style="text-anchor:start">{{ l }}</text>
    </g>

    <!-- ── what the reasoner concluded joins them ───────────────────────── -->
    <template v-if="step.link">
      <line x1="356" y1="123" x2="404" y2="123" class="wm-link"/>
      <text x="380" y="117" class="wm-lk" style="text-anchor:middle">{{ step.link }}</text>
      <text x="380" y="140" class="wm-lkn" style="text-anchor:middle">inferred</text>
    </template>
    <text v-else x="380" y="127" class="wm-sep" style="text-anchor:middle">·</text>

    <!-- ── profile, size, and the verdict that follows from them ────────── -->
    <rect x="20" y="190" width="336" height="48" rx="8" class="wm-box"/>
    <text x="36" y="208" class="wm-bh" style="text-anchor:start">PROFILE</text>
    <text x="36" y="228" :class="['wm-bv', { owl: step.profile === 'owl-rl' }]" style="text-anchor:start">{{ step.profile }}</text>
    <text x="340" y="228" class="wm-bn" style="text-anchor:end">{{ step.triples }} triples in the graph</text>

    <rect x="404" y="190" width="336" height="48" rx="8" :class="['wm-box', step.verdict]"/>
    <text x="420" y="208" class="wm-bh" style="text-anchor:start">VERDICT</text>
    <text x="420" y="228" :class="['wm-vv', step.verdict]" style="text-anchor:start">{{
      step.verdict === 'conforms' ? 'CONFORMS'
      : step.verdict === 'violations' ? 'VIOLATIONS' : 'not yet run' }}</text>
    <text x="724" y="228" class="wm-bn" style="text-anchor:end">{{
      step.verdict === 'conforms' ? '2 focus · 0 results · 4.5 ms'
      : step.verdict === 'violations' ? '2 focus · 4 results · 2.2 ms' : '' }}</text>

    <!-- ── the one line a reader should leave with ──────────────────────── -->
    <rect x="20" y="250" width="720" height="34" rx="8" :class="['wm-note', { bad: step.merged }]"/>
    <text x="380" y="271" :class="['wm-nt', { bad: step.merged }]" style="text-anchor:middle">{{ step.note }}</text>
  </template>
</StepFigure>
</template>

<style scoped>
:deep(.wm-ont){fill:var(--pg-bg2);stroke:var(--pg-rule2);stroke-width:1.2;transition:all .4s}
:deep(.wm-ont.on){stroke:var(--pg-accent);stroke-width:1.5}
:deep(.wm-oh){font:650 8.5px var(--vp-font-family-base);letter-spacing:.1em;fill:var(--pg-dim)}
:deep(.wm-ol){font:400 11px var(--vp-font-family-mono);fill:var(--pg-dim);transition:fill .4s}
:deep(.wm-ol.on){font-weight:650;fill:var(--pg-accent)}
:deep(.wm-on){font:400 9.5px var(--vp-font-family-base);fill:var(--pg-dim)}

:deep(.wm-rec){fill:var(--pg-card);stroke:var(--pg-rule2);stroke-width:1.2;transition:all .45s}
:deep(.wm-rec.merged){stroke:var(--pg-err);stroke-width:1.5}
:deep(.wm-id){font:650 12px var(--vp-font-family-mono);fill:var(--pg-fg)}
:deep(.wm-mail){font:400 9.5px var(--vp-font-family-mono);fill:var(--pg-accent)}
:deep(.wm-l){font:400 10.5px var(--vp-font-family-mono);fill:var(--pg-body);transition:fill .45s}
:deep(.wm-l.add){fill:var(--pg-err)}

:deep(.wm-link){stroke:var(--pg-err);stroke-width:1.6}
:deep(.wm-lk){font:650 9px var(--vp-font-family-mono);fill:var(--pg-err)}
:deep(.wm-lkn){font:400 8px var(--vp-font-family-base);fill:var(--pg-dim)}
:deep(.wm-sep){font:400 12px var(--vp-font-family-mono);fill:var(--pg-rule2)}

:deep(.wm-box){fill:var(--pg-bg2);stroke:var(--pg-rule2);stroke-width:1.2;transition:all .4s}
:deep(.wm-box.conforms){stroke:var(--pg-shipped);stroke-width:1.5}
:deep(.wm-box.violations){stroke:var(--pg-err);stroke-width:1.5;fill:rgba(177,58,58,.07)}
:deep(.wm-bh){font:650 8.5px var(--vp-font-family-base);letter-spacing:.1em;fill:var(--pg-dim)}
:deep(.wm-bv){font:650 13px var(--vp-font-family-mono);fill:var(--pg-body);transition:fill .4s}
:deep(.wm-bv.owl){fill:var(--pg-accent)}
:deep(.wm-vv){font:700 13px var(--vp-font-family-mono);fill:var(--pg-dim);letter-spacing:.06em;transition:fill .4s}
:deep(.wm-vv.conforms){fill:var(--pg-shipped)}
:deep(.wm-vv.violations){fill:var(--pg-err)}
:deep(.wm-bn){font:400 9.5px var(--vp-font-family-mono);fill:var(--pg-dim)}

:deep(.wm-note){fill:var(--pg-bg2);stroke:var(--pg-rule2);stroke-width:1.2;transition:all .4s}
:deep(.wm-note.bad){stroke:var(--pg-err);fill:rgba(177,58,58,.07)}
:deep(.wm-nt){font:400 11px var(--vp-font-family-mono);fill:var(--pg-body);transition:fill .4s}
:deep(.wm-nt.bad){font-weight:650;fill:var(--pg-err)}
</style>
