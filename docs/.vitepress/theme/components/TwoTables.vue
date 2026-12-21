<script setup>
import { ref, computed } from 'vue'

// Term ids here are 1,2,3… for legibility. Real ids are assigned in load order
// and are local to one database — see the page below the figure.
const STEPS = [
  { triple:['ex:alice','rdf:type','foaf:Person'],
    terms:[
      { id:1, ty:'URI', lex:'http://example.org/alice',       dt:null, lg:null, fresh:true },
      { id:2, ty:'URI', lex:'…22-rdf-syntax-ns#type',          dt:null, lg:null, fresh:true },
      { id:3, ty:'URI', lex:'http://xmlns.com/foaf/0.1/Person',dt:null, lg:null, fresh:true },
    ],
    quad:{ s:1, p:2, o:3 },
    k:'three terms, three rows, one quad',
    t:'Nothing clever yet. Each IRI is new, so each is interned once and gets an id, and the triple becomes one row of three integers.' },
  { triple:['ex:alice','foaf:name','"Alice"'],
    terms:[
      { id:4, ty:'URI',     lex:'http://xmlns.com/foaf/0.1/name', dt:null, lg:null, fresh:true },
      { id:5, ty:'LITERAL', lex:'Alice',                          dt:null, lg:null, fresh:true },
    ],
    reuse:[1],
    quad:{ s:1, p:4, o:5 },
    k:'the subject was already there',
    t:'ex:alice is not stored twice. The dictionary grew by two, not three, and the new quad points at the id alice already had. At scale this is most of the win — a graph repeats its subjects endlessly.' },
  { triple:['ex:alice','ex:age','"31"^^xsd:integer'],
    terms:[
      { id:6, ty:'URI',     lex:'http://example.org/age',               dt:null, lg:null, fresh:true },
      { id:7, ty:'URI',     lex:'…XMLSchema#integer',                   dt:null, lg:null, fresh:true, why:'the datatype is a term too' },
      { id:8, ty:'LITERAL', lex:'31',                                   dt:7,    lg:null, fresh:true },
    ],
    reuse:[1],
    quad:{ s:1, p:6, o:8 },
    k:'a typed literal interns two terms',
    t:'datatype_iri_id is a dictionary id, not a string — so xsd:integer is interned as a URI term in its own right, and must exist before the literal that points at it. That ordering is a rule the loader keeps, not an accident.' },
]

const at = ref(-1)
const dict = computed(() => STEPS.slice(0, at.value + 1).flatMap(s => s.terms))
const quads = computed(() => STEPS.slice(0, at.value + 1).map((s,i) => ({ ...s.quad, n:i })))
const cur = computed(() => at.value >= 0 ? STEPS[at.value] : null)
const freshIds = computed(() => cur.value ? cur.value.terms.map(t => t.id) : [])
const reuseIds = computed(() => cur.value ? (cur.value.reuse || []) : [])
const slots = computed(() => STEPS.slice(0, at.value + 1).reduce((n,s) => n + 3, 0))
function step () { if (at.value < STEPS.length - 1) at.value++ }
function reset () { at.value = -1 }
</script>

<template>
<div class="tt">
  <div class="tt-bar">
    <span class="tt-tally"><b>{{ slots }}</b> term slots read ·
      <b>{{ dict.length }}</b> dictionary rows · <b>{{ quads.length }}</b> quads</span>
    <button type="button" class="tt-go" :disabled="at === STEPS.length - 1" @click="step">
      {{ at < 0 ? 'load the first triple' : (at === STEPS.length - 1 ? 'all three loaded' : 'load the next triple') }}
    </button>
    <button type="button" class="tt-rs" @click="reset">start over</button>
  </div>

  <p class="tt-lbl">the source</p>
  <ul class="tt-src">
    <li v-for="(s,i) in STEPS" :key="i" :class="{ on: i <= at, now: i === at }">
      <code v-for="(t,j) in s.triple" :key="j" :class="['t'+j]">{{ t }}</code>
    </li>
  </ul>

  <div class="tt-grid">
    <div>
      <p class="tt-lbl">pgrdf._pgrdf_dictionary</p>
      <table class="tt-tbl">
        <thead><tr><th>id</th><th>term_type</th><th>lexical_value</th><th>datatype</th></tr></thead>
        <tbody>
          <tr v-for="t in dict" :key="t.id"
              :class="{ fresh: freshIds.includes(t.id), reused: reuseIds.includes(t.id) }">
            <td class="n">{{ t.id }}</td>
            <td class="ty">{{ t.ty }}</td>
            <td class="lx">{{ t.lex }}<span v-if="t.why" class="why">{{ t.why }}</span></td>
            <td class="n">{{ t.dt ?? '—' }}</td>
          </tr>
          <tr v-if="!dict.length"><td colspan="4" class="empty">empty</td></tr>
        </tbody>
      </table>
    </div>
    <div>
      <p class="tt-lbl">pgrdf._pgrdf_quads</p>
      <table class="tt-tbl">
        <thead><tr><th>subject_id</th><th>predicate_id</th><th>object_id</th><th>graph_id</th><th>is_inferred</th></tr></thead>
        <tbody>
          <tr v-for="q in quads" :key="q.n" :class="{ fresh: q.n === at }">
            <td class="n">{{ q.s }}</td><td class="n">{{ q.p }}</td><td class="n">{{ q.o }}</td>
            <td class="n dim">0</td><td class="dim">false</td>
          </tr>
          <tr v-if="!quads.length"><td colspan="5" class="empty">empty</td></tr>
        </tbody>
      </table>
    </div>
  </div>

  <div class="tt-read">
    <template v-if="cur">
      <p class="tt-k">{{ cur.k }}</p>
      <p class="tt-t">{{ cur.t }}</p>
    </template>
    <template v-else>
      <p class="tt-k">two tables, and that is the store</p>
      <p class="tt-t">Press the button and watch three triples become dictionary rows and quad rows. Nine term slots are read; eight rows are written. Watch which one is not.</p>
    </template>
  </div>
</div>
</template>

<style scoped>
.tt{margin:22px 0}
.tt-bar{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:14px}
.tt-tally{font:400 12.5px var(--vp-font-family-mono);color:var(--pg-label)}
.tt-tally b{color:var(--pg-accent);font-weight:650}
.tt-go{margin-left:auto;font:600 13px var(--vp-font-family-base);background:var(--pg-accent);
  color:var(--pg-on-accent);border:0;border-radius:999px;padding:7px 20px;cursor:pointer}
.tt-go:disabled{background:var(--pg-bg2);color:var(--pg-dim);cursor:default}
.tt-rs{font:600 12.5px var(--vp-font-family-base);color:var(--pg-label);background:none;
  border:1px solid var(--pg-rule2);border-radius:999px;padding:6px 14px;cursor:pointer}
.tt-rs:hover{color:var(--pg-fg);border-color:var(--pg-accent)}
.tt-lbl{font:650 10.5px var(--vp-font-family-base);letter-spacing:.09em;text-transform:uppercase;
  color:var(--pg-label);margin:14px 0 6px}

.tt-src{list-style:none;padding:0;margin:0}
.tt-src li{display:flex;gap:8px;flex-wrap:wrap;padding:5px 10px;border-radius:6px;
  border:1px solid transparent;opacity:.4;transition:.25s}
.tt-src li.on{opacity:1}
.tt-src li.now{border-color:var(--pg-accent);background:var(--pg-wash)}
.tt-src code{font-size:12.5px;background:none;padding:0}
.tt-src .t0{color:var(--pg-t-class)} .tt-src .t1{color:var(--pg-t-pred)} .tt-src .t2{color:var(--pg-fg)}

.tt-grid{display:grid;gap:18px}
.tt-tbl{width:100%;border-collapse:collapse;font-family:var(--vp-font-family-mono);font-size:12px;
  display:table}
.tt-tbl th{text-align:left;font-size:10px;font-weight:650;letter-spacing:.04em;color:var(--pg-dim);
  border-bottom:1px solid var(--pg-rule2);padding:4px 8px;white-space:nowrap}
.tt-tbl td{padding:5px 8px;border-bottom:1px solid var(--pg-rule2);color:var(--pg-body);
  transition:background .4s}
.tt-tbl tr.fresh td{background:var(--pg-wash)}
.tt-tbl tr.reused td{background:var(--pg-wash);box-shadow:inset 3px 0 0 var(--pg-t-pred)}
.tt-tbl .n{color:var(--pg-accent);font-weight:650;text-align:right;width:1%;white-space:nowrap}
.tt-tbl .dim{color:var(--pg-dim);font-weight:400}
.tt-tbl .ty{color:var(--pg-t-class);font-size:11px;white-space:nowrap}
.tt-tbl .lx{word-break:break-all}
.tt-tbl .why{display:block;font-family:var(--vp-font-family-base);font-size:11px;
  color:var(--pg-measured);margin-top:2px}
.tt-tbl .empty{color:var(--pg-dim);text-align:center;font-style:italic}

.tt-read{margin-top:18px;border-left:3px solid var(--pg-accent);padding:4px 0 4px 14px;min-height:84px}
.tt-k{font:600 11px var(--vp-font-family-base);letter-spacing:.1em;text-transform:uppercase;
  color:var(--pg-accent);margin:0 0 6px}
.tt-t{font-size:14.5px;line-height:1.6;color:var(--pg-body);margin:0}
@media (min-width:900px){.tt-grid{grid-template-columns:1fr}}
</style>
