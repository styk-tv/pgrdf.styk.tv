<script setup>
// pgrdf_explain is a dry run: it parses the query and compiles the SQL without
// touching a row. It returns two readings, and only one of them is the verdict.
//
// `unsupported_algebra` came back [] on every query below — including the one
// that refuses at execution with a typed 0A000. The `sql` field is where a
// refusal actually shows up, and when it is a plan, the plan is readable: the
// dictionary integer that replaced your IRI, and the depth cap, both before a
// single row is read.
import StepFigure from './StepFigure.vue'

const PRE = `PREFIX ex: <http://example.org/>
PREFIX rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#>
`

const STEPS = [
  {
    file:'plan.nt',
    qs:['SELECT ?r ?v WHERE {', '  ?r ex:version ?v', '}'],
    bgp:'1', algebra:'[]', sqlk:'plan', ran:'ok', rows:'2 rows',
    plan:['FROM pgrdf._pgrdf_quads q1',
          'WHERE q1.predicate_id = 9271296',
          '  AND q1.graph_id = <this graph>'],
    pnote:'ex:version is gone. By plan time it is an integer.',
    lead:'A dry run compiles the SQL and reads nothing.',
    cap:'One triple pattern in, one scan out — and your predicate has already stopped being an IRI. It is a dictionary integer before the query starts, which is why the second load of a file costs a fraction of the first.',
    q:'SELECT (COUNT(*) AS ?versions) WHERE { ?r ex:version ?v }',
    expect:{ vars:['versions'], rows:[['2']] } },

  {
    file:'plan.nt',
    qs:['SELECT ?r WHERE {', '  ?r a ex:Release', '  FILTER NOT EXISTS {', '    ?r ex:version ?v', '  }', '}'],
    bgp:'1', algebra:'[]', sqlk:'unavailable', ran:'refused', rows:'0A000',
    plan:['unavailable: sparql: FILTER expression',
          'not translatable: Not(Exists(Bgp { … }))'],
    pnote:'The refusal is here, in the field that holds the plan.',
    lead:'Now one that cannot run. The parse still comes back clean.',
    cap:'Valid SPARQL. It parses, it finds its one triple pattern, and it reports no unsupported algebra. The SQL field is where it says no. Run it for real and the refusal is typed — 0A000, feature_not_supported — carrying the same sentence the dry run already gave you.',
    ck:'the form pgRDF refuses, answered here without complaint,',
    q:'SELECT (COUNT(*) AS ?missing) WHERE { ?r a ex:Release FILTER NOT EXISTS { ?r ex:version ?v } }',
    expect:{ vars:['missing'], rows:[['2']] } },

  {
    file:'plan.nt',
    qs:['— every query on this page —', '', 'parse.unsupported_algebra', '', '                        []'],
    bgp:'·', algebra:'[]', sqlk:'both', ran:'both', rows:'ran · refused',
    plan:['[] on the query that runs.',
          '[] on the query that refuses.'],
    pnote:'An empty list is not a clearance.',
    lead:'The field named for unsupported things was empty every time.',
    cap:'Five queries went through this dry run. Two of them cannot execute. unsupported_algebra was an empty list for all five. Read that field alone and you would ship both refusals into production believing them checked.',
    q:'SELECT (COUNT(*) AS ?releases) WHERE { ?r a ex:Release }',
    expect:{ vars:['releases'], rows:[['4']] } },

  {
    file:'plan.nt',
    qs:['SELECT ?r WHERE {', '  ?r a ex:Release', '  OPTIONAL { ?r ex:version ?v }', '  FILTER(!BOUND(?v))', '}'],
    bgp:'2', algebra:'[]', sqlk:'plan', ran:'ok', rows:'2 rows',
    plan:['LEFT JOIN LATERAL (',
          '  SELECT q3.object_id AS v0 … OFFSET 0',
          ') q2 ON TRUE',
          'WHERE … AND (NOT ((q2.v0 IS NOT NULL)))'],
    pnote:'The same question, in algebra this engine speaks.',
    lead:'Ask it the other way and it compiles.',
    cap:'A left join and a null test — which is what NOT EXISTS means anyway. Same two releases come back, ex:r2 and ex:r4, the same two the browser found with the form that was refused. The refusal cost a rewrite, not an answer.',
    q:'SELECT (COUNT(*) AS ?missing) WHERE { ?r a ex:Release OPTIONAL { ?r ex:version ?v } FILTER(!BOUND(?v)) }',
    expect:{ vars:['missing'], rows:[['2']] } },

  {
    file:'plan.nt',
    qs:['SELECT ?s WHERE {', '  VALUES ?g { <urn:a> <urn:b> }', '  GRAPH ?g { ?s ?p ?o }', '}'],
    bgp:'1', algebra:'[]', sqlk:'unavailable', ran:'refused', rows:'refused',
    plan:['…the binding is not joined into graph',
          'resolution … the answer would silently',
          'widen to every graph (pgRDF#109).',
          'Refusing instead of returning a wrong answer.'],
    pnote:'It names the bug, the failure, and the cure.',
    lead:'And one refusal that explains itself in full.',
    cap:'This query would have returned rows. They would have been the wrong rows — every graph on the bench, not the two named. The dry run says so in prose, cites the issue number, tells you to enumerate explicit GRAPH groups instead, and states its reason for refusing. No data was read to find that out.',
    q:'SELECT (COUNT(*) AS ?n) WHERE { VALUES ?g { <urn:a> <urn:b> } GRAPH ?g { ?s ?p ?o } }',
    expect:{ vars:['n'], rows:[['0']] } },

  {
    file:'plan.nt',
    qs:['SELECT ?m WHERE {', '  ex:catalogue ex:items/rdf:rest*/rdf:first ?m', '}'],
    bgp:'3', algebra:'[]', sqlk:'plan', ran:'ok', rows:'2 rows',
    plan:['INNER JOIN LATERAL (SELECT w.start, w.reached',
          '  FROM pgrdf._path_walk(ARRAY[40], <this graph>,',
          '       …, false, 64, 0, false) w',
          '  UNION SELECT … ) AS q2'],
    pnote:'64. The depth cap, written into the SQL.',
    hi:true,
    lead:'The limit is in the plan, before you reach it.',
    cap:'A property path desugars into three patterns and a walk, and the walk carries its ceiling as a constant you can read without running anything. Sixty-four. On a list this long it never matters. On a chain of seventy it is the difference between an answer and a quiet one.',
    q:'SELECT (COUNT(*) AS ?members) WHERE { ex:catalogue ex:items/rdf:rest*/rdf:first ?m }',
    expect:{ vars:['members'], rows:[['2']] } },
]
</script>

<template>
<StepFigure :steps="STEPS" :prefixes="PRE" viewBox="0 0 760 300"
            out-title="THE SAME QUERY, RUN IN THIS BROWSER">
  <template #stage="{ step }">
    <!-- ── what was handed to the dry run ───────────────────────────────── -->
    <rect x="20" y="22" width="406" height="124" rx="9" class="wp-card"/>
    <text x="36" y="40" class="wp-h" style="text-anchor:start">HANDED TO pgrdf_explain</text>
    <text v-for="(l, i) in step.qs" :key="'q' + i" xml:space="preserve"
          x="36" :y="60 + i * 15" class="wp-q" style="text-anchor:start">{{ l }}</text>

    <!-- ── the two readings it gives back ───────────────────────────────── -->
    <rect x="442" y="22" width="298" height="56" rx="9" class="wp-card"/>
    <text x="458" y="40" class="wp-h" style="text-anchor:start">parse</text>
    <text x="458" y="60" class="wp-k" style="text-anchor:start">bgp_pattern_count</text>
    <text x="724" y="60" class="wp-vn" style="text-anchor:end">{{ step.bgp }}</text>
    <text x="458" y="72" class="wp-k" style="text-anchor:start">unsupported_algebra</text>
    <text x="724" y="72" class="wp-vq" style="text-anchor:end">{{ step.algebra }}</text>

    <rect x="442" y="90" width="298" height="56" rx="9" :class="['wp-sql', step.sqlk]"/>
    <text x="458" y="108" class="wp-h" style="text-anchor:start">sql</text>
    <text x="458" y="130" :class="['wp-sv', step.sqlk]" style="text-anchor:start">{{
      step.sqlk === 'plan' ? 'a plan, ready to run'
      : step.sqlk === 'unavailable' ? 'unavailable — and why'
      : 'one field said nothing' }}</text>

    <!-- ── the plan text itself, or the refusal ─────────────────────────── -->
    <rect x="20" y="160" width="720" height="86" rx="9"
          :class="['wp-plan', step.sqlk, { hi: step.hi }]"/>
    <text v-for="(l, i) in step.plan" :key="'p' + i" xml:space="preserve"
          x="36" :y="182 + i * 15" :class="['wp-p', step.sqlk]" style="text-anchor:start">{{ l }}</text>
    <text x="724" y="238" class="wp-pn" style="text-anchor:end">{{ step.pnote }}</text>

    <!-- ── and what happened when it was actually executed ──────────────── -->
    <rect x="20" y="258" width="720" height="32" rx="7" :class="['wp-ran', step.ran]"/>
    <text x="36" y="278" class="wp-rk" style="text-anchor:start">THEN EXECUTED FOR REAL</text>
    <text x="724" y="278" :class="['wp-rv', step.ran]" style="text-anchor:end">{{
      step.ran === 'ok' ? '✓ ' + step.rows
      : step.ran === 'refused' ? '✗ REFUSED · ' + step.rows
      : step.rows }}</text>
  </template>
</StepFigure>
</template>

<style scoped>
:deep(.wp-card){fill:var(--pg-card);stroke:var(--pg-rule2);stroke-width:1.2}
:deep(.wp-h){font:650 9px var(--vp-font-family-base);letter-spacing:.1em;fill:var(--pg-dim)}
:deep(.wp-q){font:400 11px var(--vp-font-family-mono);fill:var(--pg-body)}
:deep(.wp-k){font:400 9.5px var(--vp-font-family-mono);fill:var(--pg-dim)}
:deep(.wp-vn){font:650 10px var(--vp-font-family-mono);fill:var(--pg-fg)}
:deep(.wp-vq){font:650 10px var(--vp-font-family-mono);fill:var(--pg-accent)}

:deep(.wp-sql){fill:var(--pg-bg2);stroke:var(--pg-rule2);stroke-width:1.2;transition:all .35s}
:deep(.wp-sql.plan){stroke:var(--pg-shipped);stroke-width:1.5}
:deep(.wp-sql.unavailable){stroke:var(--pg-err);stroke-width:1.5;fill:rgba(177,58,58,.07)}
:deep(.wp-sv){font:650 11px var(--vp-font-family-mono);fill:var(--pg-dim);transition:fill .35s}
:deep(.wp-sv.plan){fill:var(--pg-shipped)}
:deep(.wp-sv.unavailable){fill:var(--pg-err)}

:deep(.wp-plan){fill:var(--pg-bg2);stroke:var(--pg-rule2);stroke-width:1.2;transition:all .35s}
:deep(.wp-plan.unavailable){stroke:var(--pg-err)}
:deep(.wp-plan.hi){stroke:var(--pg-accent);stroke-width:1.6}
:deep(.wp-p){font:400 10.5px var(--vp-font-family-mono);fill:var(--pg-body);transition:fill .35s}
:deep(.wp-p.unavailable){fill:var(--pg-err)}
:deep(.wp-pn){font:400 10px var(--vp-font-family-base);fill:var(--pg-dim)}

:deep(.wp-ran){fill:var(--pg-bg2);stroke:var(--pg-rule2);stroke-width:1.2;transition:all .35s}
:deep(.wp-ran.ok){stroke:var(--pg-shipped)}
:deep(.wp-ran.refused){stroke:var(--pg-err);fill:rgba(177,58,58,.07)}
:deep(.wp-rk){font:650 9px var(--vp-font-family-base);letter-spacing:.1em;fill:var(--pg-dim)}
:deep(.wp-rv){font:650 11px var(--vp-font-family-mono);fill:var(--pg-dim);transition:fill .35s}
:deep(.wp-rv.ok){fill:var(--pg-shipped)}
:deep(.wp-rv.refused){fill:var(--pg-err)}
</style>
