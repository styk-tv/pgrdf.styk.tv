<script setup>
import { ref, computed } from 'vue'

// Every `sql` below is what pgrdf.sparql_sql returned on a live pgRDF 0.6.44
// bench whose identity triple was EQUAL. Only whitespace has been changed.
const H = (s) => s.replace(/\u00ab(.+?)\u00bb/g, '<b>$1</b>')

const CASES = [
  {
    id:'one', tab:'one pattern',
    sparql:['PREFIX foaf: <http://xmlns.com/foaf/0.1/>','SELECT ?who WHERE { ?who a foaf:Person }'],
    rows:[[ {k:'var',t:'?who'}, {k:'iri',t:'rdf:type',id:'12'}, {k:'iri',t:'foaf:Person',id:'7402421'} ]],
    sql:`SELECT (SELECT lexical_value FROM pgrdf._pgrdf_dictionary
        WHERE id = q1.subject_id) AS "who"
FROM   pgrdf._pgrdf_quads q1
WHERE  q1.predicate_id = «12»
  AND  q1.object_id = «7402421»`,
    k:'the IRIs became integers',
    t:'Nothing in the executed SQL is a string comparison. rdf:type is term 12 and foaf:Person is term 7402421 — two bigints, looked up once at translation time. The scan compares integers; the dictionary is consulted only to turn the surviving rows back into IRIs.',
  },
  {
    id:'join', tab:'a join',
    sparql:['PREFIX foaf: <http://xmlns.com/foaf/0.1/>','SELECT ?who ?name WHERE { ?who a foaf:Person .','                          ?who foaf:name ?name }'],
    rows:[[ {k:'var',t:'?who'}, {k:'iri',t:'rdf:type',id:'12'}, {k:'iri',t:'foaf:Person',id:'7402421'} ],
          [ {k:'var',t:'?who'}, {k:'iri',t:'foaf:name',id:'7402422'}, {k:'var',t:'?name'} ]],
    join:'the shared variable is the join key',
    sql:`SELECT (SELECT lexical_value FROM pgrdf._pgrdf_dictionary
        WHERE id = q1.subject_id) AS "who",
       (SELECT lexical_value FROM pgrdf._pgrdf_dictionary
        WHERE id = q2.object_id) AS "name"
FROM   pgrdf._pgrdf_quads q1
INNER JOIN pgrdf._pgrdf_quads q2
       ON («q2.subject_id = q1.subject_id» AND q2.predicate_id = «7402422»)
WHERE  q1.predicate_id = «12»
  AND  q1.object_id = «7402421»`,
    k:'a shared variable is a join condition',
    t:'?who appears in both patterns, so the two scans become one INNER JOIN on subject_id. This is not an RDF engine imitating a join — it is a join, planned and executed by PostgreSQL, over two aliases of the same table.',
  },
  {
    id:'filter', tab:'a filter',
    sparql:['PREFIX foaf: <http://xmlns.com/foaf/0.1/>','SELECT ?who ?name WHERE { ?who a foaf:Person .','                          ?who foaf:name ?name .','                          FILTER (STRLEN(?name) > 4) }'],
    rows:[[ {k:'var',t:'?who'}, {k:'iri',t:'rdf:type',id:'12'}, {k:'iri',t:'foaf:Person',id:'7402421'} ],
          [ {k:'var',t:'?who'}, {k:'iri',t:'foaf:name',id:'7402422'}, {k:'var',t:'?name'} ]],
    join:'the shared variable is the join key',
    sql:`SELECT …same two projections…
FROM   pgrdf._pgrdf_quads q1
INNER JOIN pgrdf._pgrdf_quads q2
       ON (q2.subject_id = q1.subject_id AND q2.predicate_id = 7402422)
WHERE  q1.predicate_id = 12
  AND  q1.object_id = 7402421
  AND  («length»((SELECT lexical_value FROM pgrdf._pgrdf_dictionary
                WHERE id = q2.object_id))::numeric > 4::numeric)`,
    k:'SPARQL functions become SQL functions',
    t:'STRLEN became length, and the comparison became a numeric one. The filter is a WHERE clause in the same statement, so the planner can use it — it is not a post-filter applied to rows the engine already shipped.',
  },
  {
    id:'typo', tab:'a typo',
    sparql:['SELECT ?s WHERE { ?s <http://example.org/not-a-real-predicate> ?o }'],
    rows:[[ {k:'var',t:'?s'}, {k:'iri',t:'ex:not-a-real-predicate',id:'−1',bad:true}, {k:'var',t:'?o'} ]],
    sql:`SELECT (SELECT lexical_value FROM pgrdf._pgrdf_dictionary
        WHERE id = q1.subject_id) AS "s"
FROM   pgrdf._pgrdf_quads q1
WHERE  q1.predicate_id = «−1»`,
    bad:true,
    k:'a term that does not exist is −1',
    t:'No error. No warning. A term absent from the dictionary resolves to −1, which no row carries, so the query is valid, fast, and matches nothing. Your typo and a genuinely empty result are the same SQL statement.',
  },
  {
    id:'unsup', tab:'unsupported',
    sparql:['SELECT * WHERE { SERVICE <http://example.org/q> { ?s ?p ?o } }'],
    rows:[],
    refusal:'unavailable: sparql: unsupported algebra in select wrapper: SERVICE (federated query)',
    algebra:'Service (federation)',
    k:'no SQL, and you find out before running it',
    t:'The parse succeeds, names Service (federation) as unsupported algebra, and no SQL is produced. Refused on the request, never on the data: the same text refuses over an empty graph and a full one.',
  },
]

const pick = ref('one')
const cur  = computed(() => CASES.find(c => c.id === pick.value))
const CX = [24, 248, 496], CW = [206, 230, 240], RH = 56
const rowY = (i) => 26 + i * 86
const svgH = computed(() => cur.value.rows.length ? 26 + cur.value.rows.length * 86 - 30 + 12 : 50)
const sqlHtml = computed(() => cur.value.sql ? H(cur.value.sql) : '')
</script>

<template>
<div class="ss">
  <div class="ss-tabs">
    <button v-for="c in CASES" :key="c.id" type="button" class="ss-t"
            :class="{ on: pick === c.id, bad: c.bad || c.refusal }"
            :aria-pressed="pick === c.id" @click="pick = c.id">{{ c.tab }}</button>
  </div>

  <p class="ss-lbl">what you write</p>
  <pre class="ss-sparql"><code>{{ cur.sparql.join('\n') }}</code></pre>

  <template v-if="cur.rows.length">
    <p class="ss-lbl">how each term resolves</p>
    <svg class="ss-svg" :viewBox="`0 0 760 ${svgH}`" role="img"
         aria-label="Each triple pattern's subject, predicate and object, with the dictionary id each bound term resolves to.">
      <text class="ch" :x="CX[0]" y="14">subject_id</text>
      <text class="ch" :x="CX[1]" y="14">predicate_id</text>
      <text class="ch" :x="CX[2]" y="14">object_id</text>

      <line v-if="cur.join" class="jn" :x1="CX[0]+16" :y1="rowY(0)+RH" :x2="CX[0]+16" :y2="rowY(1)"/>
      <text v-if="cur.join" class="jt" :x="CX[0]+26" :y="rowY(0)+RH+19">{{ cur.join }}</text>

      <g v-for="(r,i) in cur.rows" :key="i">
        <g v-for="(c,j) in r" :key="j" :class="['cell', c.k, { bad: c.bad }]">
          <rect :x="CX[j]" :y="rowY(i)" :width="CW[j]" :height="RH" rx="8"/>
          <text class="tm" :x="CX[j]+14" :y="rowY(i)+24">{{ c.t }}</text>
          <text class="id" :x="CX[j]+14" :y="rowY(i)+43">{{ c.id ? '= ' + c.id : 'unbound — a column' }}</text>
        </g>
        <text class="qn" :x="CX[2]+CW[2]+8" :y="rowY(i)+34">q{{ i+1 }}</text>
      </g>
    </svg>
  </template>

  <p class="ss-lbl">{{ cur.refusal ? 'what pgrdf.sparql_sql returned' : 'what PostgreSQL executes' }}</p>
  <template v-if="cur.refusal">
    <p class="ss-alg"><span class="ss-ak">parse</span> succeeded, and named
      <code>{{ cur.algebra }}</code> as unsupported algebra</p>
    <pre class="ss-sql ref"><code>{{ cur.refusal }}</code></pre>
  </template>
  <pre v-else class="ss-sql" :class="{ bad: cur.bad }"><code v-html="sqlHtml"></code></pre>

  <div class="ss-read" :class="{ bad: cur.bad || cur.refusal }">
    <p class="ss-k">{{ cur.k }}</p>
    <p class="ss-note">{{ cur.t }}</p>
  </div>
</div>
</template>

<style scoped>
.ss{margin:22px 0}
.ss-tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px}
.ss-t{font:600 12.5px var(--vp-font-family-base);color:var(--pg-label);background:var(--pg-bg);
  border:1px solid var(--pg-rule2);border-radius:999px;padding:6px 14px;cursor:pointer;transition:.15s}
.ss-t:hover{color:var(--pg-fg);border-color:var(--pg-accent)}
.ss-t.on{background:var(--pg-wash);color:var(--pg-fg);border-color:var(--pg-accent)}
.ss-t.bad.on{border-color:var(--pg-err);color:var(--pg-err)}
.ss-lbl{font:650 10.5px var(--vp-font-family-base);letter-spacing:.09em;text-transform:uppercase;
  color:var(--pg-label);margin:16px 0 6px}
.ss-sparql,.ss-sql{background:var(--pg-bg2);border:1px solid var(--pg-rule2);border-radius:8px;
  padding:12px 14px;overflow-x:auto;margin:0}
.ss-sparql code,.ss-sql code{font:400 12.5px/1.65 var(--vp-font-family-mono);color:var(--pg-body);
  white-space:pre;background:none;padding:0}
.ss-sql{border-left:3px solid var(--pg-t-pred)}
.ss-sql.bad{border-left-color:var(--pg-err)}
.ss-sql.ref{border-left-color:var(--pg-err)}
.ss-sql :deep(b){color:var(--pg-accent);font-weight:650}
.ss-sql.bad :deep(b){color:var(--pg-err)}

.ss-svg{display:block;width:100%;height:auto;margin-bottom:4px}
.ss-svg text{font-family:var(--vp-font-family-mono)}
.ch{font-size:10px;fill:var(--pg-dim);letter-spacing:.04em}
.cell rect{fill:var(--pg-bg2);stroke:var(--pg-rule2);stroke-width:1.4}
.cell .tm{font-size:13px;font-weight:600;fill:var(--pg-fg)}
.cell .id{font-size:10.5px;fill:var(--pg-dim)}
.cell.iri rect{stroke:var(--pg-t-pred)}
.cell.iri .id{fill:var(--pg-accent);font-weight:650}
.cell.var rect{stroke-dasharray:5 4}
.cell.var .tm{fill:var(--pg-t-class)}
.cell.bad rect{stroke:var(--pg-err);stroke-width:2}
.cell.bad .id{fill:var(--pg-err)}
.jn{stroke:var(--pg-accent);stroke-width:1.6}
.jt{font-size:10px;fill:var(--pg-accent)}
.qn{font-size:11px;fill:var(--pg-dim)}

.ss-alg{margin:0 0 8px;font-size:13.5px;color:var(--pg-body)}
.ss-alg code{font-size:12.5px;color:var(--pg-err);background:var(--pg-bg2);padding:2px 6px;border-radius:4px}
.ss-ak{font-size:10.5px;letter-spacing:.09em;text-transform:uppercase;font-weight:650;
  color:var(--pg-label);margin-right:8px}
.ss-read{margin-top:16px;border-left:3px solid var(--pg-accent);padding:4px 0 4px 14px}
.ss-read.bad{border-left-color:var(--pg-err)}
.ss-k{font:600 11px var(--vp-font-family-base);letter-spacing:.1em;text-transform:uppercase;
  color:var(--pg-accent);margin:0 0 6px}
.ss-read.bad .ss-k{color:var(--pg-err)}
.ss-note{font-size:14.5px;line-height:1.6;color:var(--pg-body);margin:0}
</style>
