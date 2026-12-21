<script setup>
import { ref, computed } from 'vue'

// Five asserted facts; what a reasoning profile adds to them.
const ASSERTED = [
  { id:'a1', d:'M160 174 L300 120', label:'rdf:type',        lx:196, ly:156 },
  { id:'a2', d:'M310 96 L372 96',   label:'subClassOf',      lx:341, ly:70, mid:1 },
  { id:'a3', d:'M484 96 L546 96',   label:'subClassOf',      lx:515, ly:70, mid:1 },
  { id:'a4', d:'M270 190 L600 262', label:'ex:worksOn',      lx:378, ly:222 },
  { id:'a5', d:'M96 200 L96 300',   label:'ex:knows',        lx:22,  ly:254 },
]
const DERIVED = {
  d1:{ t:'ex:alice  rdf:type  foaf:Person',           p:'rdf:type',        owl:0, src:['a1','a2'],
       d:'M278 186 C400 180 440 150 448 118', label:'rdf:type', lx:236, ly:186,
       why:'<b>rdfs9.</b> alice is an Engineer, and every Engineer is a Person. The oldest rule in the book, and the one that makes a type hierarchy worth writing down.' },
  d2:{ t:'ex:alice  rdf:type  foaf:Agent',            p:'rdf:type',        owl:0, src:['d1','a3'],
       d:'M280 196 C460 220 560 180 598 118', label:'rdf:type', lx:430, ly:238,
       why:'<b>rdfs9, on a derived fact.</b> Its input is <code>d1</code>, which the reasoner produced a moment earlier — closure feeds on itself until nothing new appears.' },
  d3:{ t:'ex:Engineer  rdfs:subClassOf  foaf:Agent',  p:'rdfs:subClassOf', owl:0, src:['a2','a3'],
       d:'M300 76 C380 20 520 20 600 76', label:'rdfs:subClassOf', lx:368, ly:34,
       why:'<b>rdfs11.</b> Subclass is transitive, so the hierarchy is flattened once instead of walked on every query.' },
  d4:{ t:'ex:apollo  ex:staffedBy  ex:alice',         p:'ex:staffedBy',    owl:1, src:['a4'],
       d:'M600 274 C430 310 250 300 172 212', label:'ex:staffedBy', lx:366, ly:314,
       why:'<b>prp-inv.</b> staffedBy is declared the inverse of worksOn, so one assertion answers questions asked from either end.' },
  d5:{ t:'ex:bob  ex:knows  ex:alice',                p:'ex:knows',        owl:1, src:['a5'],
       d:'M110 300 C170 270 170 230 118 200', label:'ex:knows', lx:154, ly:258,
       why:'<b>prp-symp.</b> knows is symmetric. Nobody had to write the other direction, and now nobody has to remember to.' },
}
const SET = { none:[], rdfs:['d1','d2','d3'], owl:['d1','d2','d3','d4','d5'] }
const PROFILES = [ {id:'none',label:'no closure'}, {id:'rdfs',label:'RDFS'}, {id:'owl',label:'OWL 2 RL'} ]

const profile = ref('owl')
const picked  = ref(null)
const rows    = computed(() => SET[profile.value].map(id => ({ id, ...DERIVED[id] })))
const on      = (id) => SET[profile.value].includes(id)
const cur     = computed(() => picked.value && on(picked.value) ? DERIVED[picked.value] : null)
const srcOf   = computed(() => cur.value ? cur.value.src : [])

const summary = computed(() => {
  const by = {}; rows.value.forEach(r => by[r.p] = (by[r.p]||0)+1)
  const out = Object.entries(by).map(([p,n]) => [p, '+'+n])
  if (out.length) out.push(['added', '+'+rows.value.length])
  return out
})
function setProfile(p){ profile.value = p; if (!on(picked.value)) picked.value = null }
</script>

<template>
<div class="mzx">
  <div class="seg" role="group" aria-label="Reasoning profile">
    <button v-for="p in PROFILES" :key="p.id" type="button"
            :aria-pressed="profile===p.id" @click="setProfile(p.id)">{{ p.label }}</button>
  </div>

  <div class="mz">
    <div>
      <svg class="mz-svg" viewBox="0 0 700 430" role="img"
           aria-label="Five asserted facts and what each reasoning profile derives from them">
        <defs>
          <marker id="mzm" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill="var(--pg-rule2)"/>
          </marker>
        </defs>

        <g>
          <path v-for="e in ASSERTED" :key="e.id" class="e-a"
                :class="{'hl-src':srcOf.includes(e.id)}" marker-end="url(#mzm)" :d="e.d"/>
          <text v-for="e in ASSERTED" :key="'t'+e.id" class="pl" :x="e.lx" :y="e.ly"
                :text-anchor="e.mid ? 'middle' : 'start'">{{ e.label }}</text>
        </g>

        <g>
          <template v-for="(v,id) in DERIVED" :key="id">
            <path class="e-d" :class="[v.owl?'owl':'rdfs', {on:on(id), hl:picked===id&&on(id), 'hl-src':srcOf.includes(id)}]" :d="v.d"/>
            <text class="pd" :class="[v.owl?'owl':'rdfs', {on:on(id)}]" :x="v.lx" :y="v.ly">{{ v.label }}</text>
          </template>
        </g>

        <g>
          <rect class="nd" x="100" y="174" width="140" height="40" rx="20"/><text class="tn" x="170" y="199" text-anchor="middle">ex:alice</text>
          <rect class="nd" x="100" y="300" width="140" height="40" rx="20"/><text class="tn" x="170" y="325" text-anchor="middle">ex:bob</text>
          <rect class="nd" x="600" y="242" width="150" height="40" rx="20" transform="translate(-50,0)"/><text class="tn" x="625" y="267" text-anchor="middle">ex:apollo</text>
          <rect class="nd nd-c" x="386" y="76" width="150" height="40" rx="7" transform="translate(-76,0)"/><text class="tn tc" x="385" y="101" text-anchor="middle">ex:Engineer</text>
          <rect class="nd nd-c" x="372" y="76" width="112" height="40" rx="7"/><text class="tn tc" x="428" y="101" text-anchor="middle">foaf:Person</text>
          <rect class="nd nd-c" x="546" y="76" width="106" height="40" rx="7"/><text class="tn tc" x="599" y="101" text-anchor="middle">foaf:Agent</text>
        </g>
      </svg>
    </div>

    <div>
      <p class="mz-k">pgrdf.graph_diff_summary(:before, :after)</p>
      <table v-if="summary.length" class="mz-sum"><tbody>
        <tr v-for="[k,n] in summary" :key="k" :class="{tot:k==='added'}"><td>{{ k }}</td><td>{{ n }}</td></tr>
      </tbody></table>
      <p v-else class="mz-empty">5 asserted facts, nothing derived.</p>

      <p class="mz-k">graph_diff(… side =&gt; 'added')</p>
      <button v-for="r in rows" :key="r.id" type="button" class="drow" :class="{owl:r.owl}"
              :aria-pressed="picked===r.id" @click="picked = picked===r.id ? null : r.id">
        {{ r.t }}<small>{{ r.owl ? 'OWL 2 RL only' : 'RDFS and above' }}</small>
      </button>
      <p v-if="!rows.length" class="mz-empty">Nothing was added. Turn a profile on.</p>

      <p v-if="cur" class="mz-why" v-html="cur.why"></p>
      <p v-else-if="rows.length" class="mz-why mz-hint">Pick a derived fact to see which facts it came from.</p>
    </div>
  </div>
</div>
</template>

<style scoped>
.mzx{margin:22px 0}
.seg{display:inline-flex;border:1px solid var(--pg-rule2);border-radius:999px;overflow:hidden;margin:0 0 14px}
.seg button{font:600 13px var(--vp-font-family-base);color:var(--pg-label);background:var(--pg-bg);
  border:0;border-right:1px solid var(--pg-rule);padding:7px 15px;cursor:pointer}
.seg button:last-child{border-right:0}
.seg button:hover{color:var(--pg-fg)}
.seg button[aria-pressed="true"]{background:var(--pg-accent);color:var(--pg-on-accent)}
.mz{display:grid;gap:16px;grid-template-columns:minmax(0,1.45fr) minmax(0,1fr);align-items:start}
@media (max-width:960px){.mz{grid-template-columns:1fr}}
.mz-svg{display:block;width:100%;height:auto}
.mz-svg text{font-family:var(--vp-font-family-mono);font-size:11.5px;fill:var(--pg-body)}
.mz-svg .e-a{stroke:var(--pg-rule2);stroke-width:1.6;fill:none;transition:stroke .25s,stroke-width .25s}
.mz-svg .e-d{fill:none;stroke-width:2;stroke-dasharray:5 4;opacity:0;transition:opacity .4s,stroke-width .25s,stroke .25s}
.mz-svg .e-d.rdfs{stroke:var(--pg-accent)} .mz-svg .e-d.owl{stroke:var(--pg-measured)}
.mz-svg .e-d.on{opacity:1}
.mz-svg .hl{stroke-width:4}
.mz-svg .hl-src{stroke:var(--pg-t-pred);stroke-width:3.4}
.mz-svg .pl{fill:var(--pg-t-pred);font-size:10.5px}
.mz-svg .pd{font-size:10.5px;opacity:0;transition:opacity .4s}
.mz-svg .pd.rdfs{fill:var(--pg-accent)} .mz-svg .pd.owl{fill:var(--pg-measured)}
.mz-svg .pd.on{opacity:1}
.mz-svg .nd{fill:var(--pg-card);stroke:var(--pg-rule2);stroke-width:1.5}
.mz-svg .nd-c{fill:var(--pg-t-class-bg);stroke:var(--pg-t-class)}
.mz-svg .tn{fill:var(--pg-body)} .mz-svg .tc{fill:var(--pg-t-class)}
.mz-k{font:600 11px var(--vp-font-family-base);letter-spacing:.1em;text-transform:uppercase;
  color:var(--pg-label);margin:0 0 7px}
.mz-sum{width:100%;font-size:13px;margin:0 0 14px;border-collapse:collapse}
.mz-sum td{padding:4px 8px;border-bottom:1px solid var(--pg-rule);font-family:var(--vp-font-family-mono)}
.mz-sum td:last-child{text-align:right;color:var(--pg-label)}
.mz-sum tr.tot td{font-weight:700;color:var(--pg-fg)}
.mz-empty{color:var(--pg-dim);font-size:14px;margin:0 0 14px}
.drow{display:block;width:100%;text-align:left;font:400 12.5px/1.45 var(--vp-font-family-mono);
  color:var(--pg-body);background:var(--pg-bg);border:1px solid var(--pg-rule);
  border-left:3px solid var(--pg-accent);border-radius:7px;padding:7px 10px;margin:0 0 6px;cursor:pointer}
.drow.owl{border-left-color:var(--pg-measured)}
.drow:hover{border-color:var(--pg-accent)}
.drow[aria-pressed="true"]{background:var(--pg-wash);border-color:var(--pg-accent)}
.drow small{display:block;font-family:var(--vp-font-family-base);font-size:11.5px;color:var(--pg-label);margin-top:3px}
.mz-why{font-size:14.5px;line-height:1.6;color:var(--pg-body);margin:12px 0 0}
.mz-hint{color:var(--pg-dim)}
.mz-why :deep(b){color:var(--pg-fg)}
.mz-why :deep(code){font-family:var(--vp-font-family-mono);font-size:.92em;background:var(--pg-wash);padding:2px 5px;border-radius:4px}
</style>
