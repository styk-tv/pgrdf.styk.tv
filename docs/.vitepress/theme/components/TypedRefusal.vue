<script setup>
import { ref, computed } from 'vue'

// Six results from one validate call. Each knows its own next move,
// because the constraint component is a type and not a sentence.
const RESULTS = [
  { id:'r1', node:'ex:alice',  comp:'sh:MaxCountConstraintComponent',  lane:'repair',   kind:'code',   sy:33,  ty:47,
    json:`{"focusNode":  "ex:alice",\n "resultPath": "ex:email",\n "sourceConstraintComponent":\n     "sh:MaxCountConstraintComponent",\n "value":      "alice@example.org"}`,
    sql:`SELECT * FROM pgrdf.duplicate_report('people');\nSELECT pgrdf.dedup_graph('people');  -- then re-ask`,
    why:`Two values where the shape allows one. Nothing about the world is in dispute — the graph says the same thing twice. The report names the pairs <b>before</b> anything is removed.` },
  { id:'r2', node:'ex:alice',  comp:'sh:ClassConstraintComponent',     lane:'rederive', kind:'reason', sy:95,  ty:139,
    json:`{"focusNode":  "ex:alice",\n "resultPath": "ex:worksOn",\n "sourceConstraintComponent":\n     "sh:ClassConstraintComponent",\n "value":      "ex:apollo"}`,
    sql:`SELECT pgrdf.materialize('people',\n                         profile => 'owl-rl');\nSELECT pgrdf.validate('people', 'shapes');`,
    why:`<b>ex:apollo</b> is not an <code>ex:Project</code> — not <em>yet</em>. Ask the reasoner before you ask a person: a class membership that follows from a rule is not an error, it is a fact nobody had written down.` },
  { id:'r3', node:'ex:bob',    comp:'sh:DatatypeConstraintComponent',  lane:'boundary', kind:'code',   sy:157, ty:231,
    json:`{"focusNode":  "ex:bob",\n "resultPath": "ex:age",\n "sourceConstraintComponent":\n     "sh:DatatypeConstraintComponent",\n "value":      "forty"}`,
    sql:`-- Not a graph problem. "forty" should never\n-- have been admitted. Repair the staged load,\n-- not the triple it produced.`,
    why:`The wrong <i>kind</i> of thing arrived. Fixing it here would hide where it came from, and the next batch brings it back. <b>Datatype failures point upstream</b> — past the graph, to whatever let the value in.` },
  { id:'r4', node:'ex:apollo', comp:'sh:MinCountConstraintComponent',  lane:'rederive', kind:'reason', sy:219, ty:139,
    json:`{"focusNode":  "ex:apollo",\n "resultPath": "ex:staffedBy",\n "sourceConstraintComponent":\n     "sh:MinCountConstraintComponent",\n "value":      null}`,
    sql:`SELECT pgrdf.materialize('people',\n                         profile => 'owl-rl');\nSELECT pgrdf.validate('people', 'shapes');`,
    why:`Required, and absent. But absent from <em>what</em>? <b>ex:alice ex:worksOn ex:apollo</b> is already asserted and <code>ex:staffedBy</code> is its inverse — the fact is not missing, only unstated. Closure states it, and the second pass is silent.` },
  { id:'r5', node:'ex:carol',  comp:'sh:PatternConstraintComponent',   lane:'repair',   kind:'code',   sy:281, ty:47,
    json:`{"focusNode":  "ex:carol",\n "resultPath": "ex:code",\n "sourceConstraintComponent":\n     "sh:PatternConstraintComponent",\n "value":      "ACME/7"}`,
    sql:`-- The value is real; the vocabulary is narrow.\n-- Map it, or widen the shape on purpose --\n-- and record which of the two you chose.`,
    why:`Outside the agreed vocabulary. Two honest answers: translate the value, or admit the vocabulary was too narrow. Both are edits somebody signs. Neither is a bug.` },
  { id:'r6', node:'ex:apollo', comp:'sh:XoneConstraintComponent',      lane:'escalate', kind:'human',  sy:343, ty:323,
    json:`{"focusNode":  "ex:apollo",\n "resultPath": null,\n "sourceConstraintComponent":\n     "sh:XoneConstraintComponent",\n "value":      "ex:apollo"}`,
    sql:`-- No handler, and that is the finding.\n-- ex:apollo satisfies ex:ActiveProject AND\n-- ex:ArchivedProject. One of the two sources\n-- is wrong about the world.`,
    why:`Two things are true that cannot both be. This is the one worth waking somebody for — and because the other five routed themselves, it arrives <b>alone</b> instead of buried in a wall of red.` },
]

const LANES = [
  { id:'repair',   kind:'code',   y:10,  title:'Repair in place',           hint:'pgrdf.dedup_graph(…) · rewrite the value' },
  { id:'rederive', kind:'reason', y:102, title:'Re-derive, then ask again',  hint:'pgrdf.materialize(…) → validate' },
  { id:'boundary', kind:'code',   y:194, title:'Fix where it enters',        hint:'the staged loader, not the graph' },
  { id:'escalate', kind:'human',  y:286, title:'Escalate — a person decides', hint:'no handler, and that is the finding' },
]

const ALL = {
  json:`WITH r AS (\n  SELECT jsonb_array_elements(report->'results') AS x\n  FROM   pgrdf.validate('people','shapes'))\nSELECT x ->> 'sourceConstraintComponent' AS kind,\n       count(*)\nFROM   r GROUP BY 1 ORDER BY 2 DESC;`,
  sql:`CASE x ->> 'sourceConstraintComponent'\n  WHEN 'sh:MaxCountConstraintComponent' THEN 'repair'\n  WHEN 'sh:PatternConstraintComponent'  THEN 'repair'\n  WHEN 'sh:ClassConstraintComponent'    THEN 'rederive'\n  WHEN 'sh:MinCountConstraintComponent' THEN 'rederive'\n  WHEN 'sh:DatatypeConstraintComponent' THEN 'boundary'\n  ELSE                                       'escalate'\nEND`,
  why:`Six failures in. <b>Five leave with a next move that code can take</b>; one is news. The type travels in the row, so the routing is a <code>CASE</code> — no log scraping, no regular expressions against error strings, no person standing in the path of a machine-readable instruction.`,
}

const sel = ref(null)          // null = "all six"
const pick = (id) => { sel.value = sel.value === id ? null : id }
const cur  = computed(() => RESULTS.find(r => r.id === sel.value) || null)

const counts = computed(() => {
  const n = {}; LANES.forEach(l => n[l.id] = 0); RESULTS.forEach(r => n[r.lane]++); return n
})
const wireOn  = (r) => sel.value === null || sel.value === r.id
const laneLit = (l) => sel.value === null || cur.value?.lane === l.id
const pane = computed(() => cur.value
  ? { k1:'the result', k2:'the next move', json:cur.value.json, sql:cur.value.sql, why:cur.value.why }
  : { k1:'ask what kind came back', k2:'route on the type', json:ALL.json, sql:ALL.sql, why:ALL.why })
const path = (r) => `M222 ${r.sy} C272 ${r.sy} 290 ${r.ty} 336 ${r.ty}`
</script>

<template>
<div class="dpx">
  <div class="dp-bar">
    <button type="button" class="dp-btn" :aria-pressed="sel===null" @click="sel=null">Dispatch all six</button>
    <span class="dp-note">or pick one result</span>
  </div>

  <div class="dp">
    <div>
      <svg class="dp-svg" viewBox="0 0 700 400" role="img" aria-label="Six SHACL results routed by constraint component into four kinds of next move">
        <g>
          <path v-for="r in RESULTS" :key="'w'+r.id" class="w" :class="{on:wireOn(r)}" :data-k="r.kind" :d="path(r)"/>
        </g>
        <path class="bnd" d="M262 4 L262 372"/>
        <text class="bnd-t" x="262" y="390" text-anchor="middle">the type decides</text>
        <g>
          <g v-for="r in RESULTS" :key="r.id" class="r" :class="{sel:sel===r.id}" :data-k="r.kind"
             role="button" tabindex="0" :aria-pressed="sel===r.id" :aria-label="r.node + ', ' + r.comp"
             @click="pick(r.id)" @keydown.enter.prevent="pick(r.id)" @keydown.space.prevent="pick(r.id)">
            <rect class="rp" x="4" :y="r.sy-23" width="218" height="46" rx="9"/>
            <text class="r-n" x="16" :y="r.sy-4">{{ r.node }}</text>
            <text class="r-c" x="16" :y="r.sy+13">{{ r.comp }}</text>
          </g>
        </g>
        <g>
          <g v-for="l in LANES" :key="l.id" class="l" :class="{lit:laneLit(l)}" :data-k="l.kind">
            <rect class="ln" x="336" :y="l.y" width="360" height="74" rx="11"/>
            <text class="l-t" x="352" :y="l.y+30">{{ l.title }}</text>
            <text class="l-h" x="352" :y="l.y+52">{{ l.hint }}</text>
            <text v-if="sel===null" class="l-n" x="680" :y="l.y+30" text-anchor="end">×{{ counts[l.id] }}</text>
          </g>
        </g>
        <g>
          <circle v-for="r in RESULTS" :key="'p'+r.id" class="pin" :class="{on:wireOn(r)}" :data-k="r.kind" cx="336" :cy="r.ty" r="4"/>
        </g>
      </svg>
    </div>

    <div class="dp-pane">
      <p class="dp-k">{{ pane.k1 }}</p>
      <pre><code>{{ pane.json }}</code></pre>
      <p class="dp-k">{{ pane.k2 }}</p>
      <pre><code>{{ pane.sql }}</code></pre>
    </div>

    <div class="dp-read">
      <p class="dp-why" v-html="pane.why"></p>
      <p class="dp-note">Snippets are illustrative; exact signatures live in the reference.</p>
    </div>
  </div>
</div>
</template>

<style scoped>
.dpx{margin:22px 0}
.dp-bar{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:0 0 12px}
.dp-btn{font:600 13px var(--vp-font-family-base);color:var(--pg-label);background:var(--pg-bg);
  border:1px solid var(--pg-rule2);border-radius:999px;padding:7px 15px;cursor:pointer;transition:.15s}
.dp-btn:hover{color:var(--pg-fg);border-color:var(--pg-accent)}
.dp-btn[aria-pressed="true"]{background:var(--pg-accent);color:var(--pg-on-accent);border-color:var(--pg-accent)}
.dp-note{font-size:12.5px;color:var(--pg-dim);margin:0}
.dp{display:grid;gap:18px;grid-template-columns:1fr}
.dp-svg{display:block;width:100%;height:auto}
.dp-svg text{font-family:var(--vp-font-family-mono);font-size:11.5px;fill:var(--pg-body)}
.dp-svg [data-k="code"]{--k:var(--pg-t-pred)}
.dp-svg [data-k="reason"]{--k:var(--pg-accent)}
.dp-svg [data-k="human"]{--k:var(--pg-err)}
.dp-svg .rp{fill:var(--pg-card);stroke:var(--pg-rule2);stroke-width:1.4;transition:stroke .18s,fill .18s,stroke-width .18s}
.dp-svg g.r{cursor:pointer;outline:none}
.dp-svg g.r:hover .rp{stroke:var(--k)}
.dp-svg g.r:focus-visible .rp{stroke:var(--pg-accent);stroke-width:2.6;stroke-dasharray:4 3}
.dp-svg g.r.sel .rp{stroke:var(--k);stroke-width:2.6;fill:var(--pg-wash)}
.dp-svg .r-n{fill:var(--pg-fg);font-size:12px}
.dp-svg .r-c{fill:var(--pg-t-shape);font-size:10.5px}
.dp-svg g.r.sel .r-c{fill:var(--k)}
.dp-svg .bnd{stroke:var(--pg-rule2);stroke-width:1.2;stroke-dasharray:3 5;fill:none}
.dp-svg .bnd-t{fill:var(--pg-dim);font-size:10px}
.dp-svg .w{fill:none;stroke:var(--pg-rule2);stroke-width:1.4;opacity:.3;transition:opacity .3s,stroke-width .3s,stroke .3s}
.dp-svg .w.on{opacity:1;stroke-width:2.6;stroke:var(--k)}
.dp-svg .ln{fill:var(--pg-bg2);stroke:var(--pg-rule2);stroke-width:1.4;transition:stroke .2s,stroke-width .2s,fill .2s}
.dp-svg g.l.lit .ln{stroke:var(--k);stroke-width:2.4;fill:var(--pg-wash)}
.dp-svg .l-t{font-family:var(--vp-font-family-base);font-weight:600;font-size:13px;fill:var(--pg-fg)}
.dp-svg g.l.lit .l-t{fill:var(--k)}
.dp-svg .l-h{fill:var(--pg-label);font-size:10.5px}
.dp-svg .l-n{font-family:var(--vp-font-family-base);font-weight:700;font-size:13px;fill:var(--k)}
.dp-svg .pin{fill:var(--k);opacity:0;transition:opacity .3s}
.dp-svg .pin.on{opacity:1}
.dp-k{font:600 11px var(--vp-font-family-base);letter-spacing:.1em;text-transform:uppercase;
  color:var(--pg-label);margin:0 0 6px}
.dp-pane{display:grid;gap:0 16px;grid-template-columns:1fr}
.dp-pane pre{margin:0 0 10px;background:var(--pg-wash);border:1px solid var(--pg-rule);
  border-radius:9px;padding:12px 14px;overflow-x:auto}
.dp-pane code{font:400 12.5px/1.55 var(--vp-font-family-mono);color:var(--pg-body);white-space:pre}
.dp-read{border-top:1px solid var(--pg-rule);padding-top:12px}
.dp-why{font-size:15px;line-height:1.65;color:var(--pg-body);margin:0 0 6px}
.dp-why :deep(b){color:var(--pg-fg)}
.dp-why :deep(code){font-family:var(--vp-font-family-mono);font-size:.92em;
  background:var(--pg-wash);padding:2px 5px;border-radius:4px}
</style>
