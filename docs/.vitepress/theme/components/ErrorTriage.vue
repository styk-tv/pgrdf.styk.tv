<script setup>
import { ref, computed } from 'vue'

// Eight real pgRDF errors. Seven are refusals; one is a defect.
// Codes and message shapes are from the engine's errors-and-diagnostics chapter.
const CASES = [
  { id:'service', code:'0A000', call:"sparql('… SERVICE <http://…> { ?s ?p ?o } …')",
    msg:'sparql: unsupported algebra in select wrapper: SERVICE (federated query)',
    route:'A', who:'change the request',
    next:'Rewrite without the construct, or do that part outside the engine. Retrying unchanged will fail identically — and, since 0.6.41, fail identically whatever the graph holds.' },
  { id:'parse', code:'42601', call:"sparql('SELECT ?s WHERE { ?s ?p ?o ')",
    msg:'sparql: parse error: error at 1:28: expected one of ",", ".", ";", "{", …',
    route:'A', who:'fix the query',
    next:'The position is in the message. This is the one refusal an agent can usually repair on its own and retry once.' },
  { id:'profile', code:'22023', call:"materialize(1, 'bogus')",
    msg:'materialize: unknown profile "bogus" (supported: \u2018owl-rl\u2019, \u2018rdfs\u2019)',
    route:'A', who:'fix the argument',
    next:'The message carries the accepted values. An agent can pick from them without asking anybody.' },
  { id:'nograph', code:'42704', call:'graph_digest(99999)',
    msg:'no such graph',
    route:'A', who:'fix the name, or create it',
    next:'Distinct from an empty graph, which is a perfectly good graph that answers nothing. This one does not exist.' },
  { id:'locked', code:'55P03', call:'import into a graph under lock_graph',
    msg:'the graph is locked',
    route:'A', who:'unlock it, or leave it alone',
    next:'A checkpoint is doing its job. Unlocking takes a reason, which is the point — the reason is what the next reader sees.' },
  { id:'trunc', code:'54000', call:"sparql('… foaf:knows+ …') with on_path_truncation = 'error'",
    msg:'sparql: property path truncated at pgrdf.path_max_depth=1',
    route:'A', who:'narrow the request, or raise the limit',
    next:'The setting was asked to forbid partial answers, so it did. The default instead returns the partial answer with a warning — which is why an agent reads last_call_stats() rather than trusting a row count.' },
  { id:'notarget', code:'XX000', call:'validate(g, 999) under strict => true',
    msg:'validate: shapes graph 999 declares no SHACL target',
    route:'B', who:'point it at real shapes',
    next:'XX000, and still a refusal — it is one of six the engine documents by the start of its message. A mistyped shapes graph id would otherwise report the same conforms:true as a clean run.' },
  { id:'defect', code:'XX000', call:'any query-path call',
    msg:'(a message that names none of the six)',
    route:'C', who:'report it',
    next:'On the query path every deliberate refusal has carried a proper code since 0.6.41. An XX000 from there means the engine reached a state it should never be in. File it with the query.' },
]

const ROUTES = {
  A: 'M300 32 L300 78 L110 78 L110 226',
  B: 'M300 32 L300 78 L520 78 L520 160 L320 160 L320 226',
  C: 'M300 32 L300 78 L520 78 L520 160 L700 160 L700 226',
}
const OUT = {
  A: { x:20,  w:185, k:'a refusal',            t:'the code says who acts' },
  B: { x:230, w:255, k:'a refusal, as XX000',  t:'one of the six, named by its message' },
  C: { x:510, w:240, k:'a defect',             t:'nothing to do with your request' },
}

const pickId = ref('service')
const runs   = ref(0)
const cur    = computed(() => CASES.find(c => c.id === pickId.value))
function pick (id) { pickId.value = id; runs.value++ }
const live = (r) => cur.value.route === r
const d1   = computed(() => cur.value.route !== 'A')   // was the XX000 branch taken
</script>

<template>
<div class="et">
  <div class="et-pick">
    <button v-for="c in CASES" :key="c.id" type="button" class="et-b"
            :class="{ on: pickId === c.id, bad: c.route === 'C' }"
            :aria-pressed="pickId === c.id" @click="pick(c.id)">{{ c.code }}</button>
  </div>

  <svg class="et-svg" viewBox="0 0 760 300" role="img"
       aria-label="A decision tree sorting a pgRDF error into a refusal, a refusal arriving as XX000, or a defect.">
    <!-- the faint skeleton, always visible -->
    <g class="skel">
      <path v-for="(d,k) in ROUTES" :key="'s'+k" :d="d"/>
    </g>
    <!-- the live route -->
    <path class="lit" :d="ROUTES[cur.route]"/>
    <circle class="tok" r="4.5" :key="runs">
      <animateMotion :path="ROUTES[cur.route]" dur="1.1s" fill="freeze" calcMode="spline"
                     keyTimes="0;1" keySplines="0.3 0 0.2 1"/>
    </circle>

    <!-- arrival -->
    <rect class="pill" x="220" y="6" width="160" height="26" rx="13"/>
    <text class="pl" x="300" y="23">an error arrives</text>

    <!-- decision 1 -->
    <g class="dia on">
      <path d="M200 78 L300 48 L400 78 L300 108 Z"/>
      <text class="dt" x="300" y="76">is the code</text>
      <text class="dc" x="300" y="92">XX000?</text>
    </g>
    <text class="br" x="168" y="72" text-anchor="end" :class="{ on: !d1 }">no</text>
    <text class="br" x="430" y="72" :class="{ on: d1 }">yes</text>

    <!-- decision 2 -->
    <g class="dia" :class="{ on: d1 }">
      <path d="M390 160 L520 130 L650 160 L520 190 Z"/>
      <text class="dt" x="520" y="158">does its message name</text>
      <text class="dc" x="520" y="174">one of the six?</text>
    </g>
    <text class="br" x="366" y="154" text-anchor="end" :class="{ on: cur.route === 'B' }">yes</text>
    <text class="br" x="672" y="154" :class="{ on: cur.route === 'C' }">no</text>

    <!-- outcomes -->
    <g v-for="(o,k) in OUT" :key="'o'+k" class="out" :class="[{ on: live(k) }, k === 'C' ? 'defect' : 'refusal']">
      <rect :x="o.x" y="226" :width="o.w" height="60" rx="10"/>
      <text class="ok" :x="o.x + o.w/2" y="250">{{ o.k }}</text>
      <text class="ot" :x="o.x + o.w/2" y="269">{{ o.t }}</text>
    </g>
  </svg>

  <div class="et-read" :class="{ bad: cur.route === 'C' }">
    <p class="et-call"><span class="et-ck">call</span> <code>{{ cur.call }}</code></p>
    <p class="et-msg"><b>{{ cur.code }}</b> {{ cur.msg }}</p>
    <p class="et-who"><span class="et-ck">who acts</span> {{ cur.who }}</p>
    <p class="et-next">{{ cur.next }}</p>
  </div>
</div>
</template>

<style scoped>
.et{margin:22px 0}
.et-pick{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px}
.et-b{font:600 12px var(--vp-font-family-mono);color:var(--pg-label);background:var(--pg-bg);
  border:1px solid var(--pg-rule2);border-radius:6px;padding:5px 11px;cursor:pointer;transition:.15s}
.et-b:hover{color:var(--pg-fg);border-color:var(--pg-accent)}
.et-b.on{background:var(--pg-wash);color:var(--pg-fg);border-color:var(--pg-accent)}
.et-b.bad.on{border-color:var(--pg-err);color:var(--pg-err)}
.et-svg{display:block;width:100%;height:auto}
.et-svg text{font-family:var(--vp-font-family-mono);text-anchor:middle}

.skel path{fill:none;stroke:var(--pg-rule2);stroke-width:1.2;opacity:.45}
.lit{fill:none;stroke:var(--pg-accent);stroke-width:2;transition:.3s}
.tok{fill:var(--pg-accent)}

.pill{fill:var(--pg-wash);stroke:var(--pg-accent);stroke-width:1.4}
.pl{font-size:12px;fill:var(--pg-accent)}

.dia path{fill:var(--pg-bg2);stroke:var(--pg-rule2);stroke-width:1.4;transition:.3s}
.dia.on path{stroke:var(--pg-accent);stroke-width:1.9;fill:var(--pg-wash)}
.dia text{fill:var(--pg-dim);transition:fill .3s}
.dia.on .dt,.dia.on .dc{fill:var(--pg-fg)}
.dt{font-size:10px} .dc{font-size:11.5px;font-weight:650}
.br{font-size:10.5px;fill:var(--pg-dim);transition:fill .3s}
.br.on{fill:var(--pg-accent);font-weight:650}

.out rect{fill:var(--pg-bg2);stroke:var(--pg-rule2);stroke-width:1.4;transition:.3s}
.out .ok{font-size:12.5px;font-weight:650;fill:var(--pg-dim);transition:fill .3s}
.out .ot{font-size:10px;fill:var(--pg-dim);transition:fill .3s}
.out.refusal.on rect{stroke:var(--pg-t-pred);stroke-width:2.2}
.out.refusal.on .ok{fill:var(--pg-t-pred)} .out.refusal.on .ot{fill:var(--pg-label)}
.out.defect.on rect{stroke:var(--pg-err);stroke-width:2.2}
.out.defect.on .ok{fill:var(--pg-err)} .out.defect.on .ot{fill:var(--pg-label)}
@media (prefers-reduced-motion:reduce){.et-svg animateMotion{display:none}}

.et-read{margin-top:16px;border-left:3px solid var(--pg-t-pred);padding:4px 0 4px 14px}
.et-read.bad{border-left-color:var(--pg-err)}
.et-ck{font-size:10.5px;letter-spacing:.09em;text-transform:uppercase;font-weight:650;
  color:var(--pg-label);margin-right:8px}
.et-call{margin:0 0 7px;font-size:13px}
.et-call code{font-size:12.5px;background:var(--pg-bg2);padding:2px 6px;border-radius:4px}
.et-msg{margin:0 0 7px;font:400 13.5px var(--vp-font-family-mono);color:var(--pg-body)}
.et-msg b{color:var(--pg-err);margin-right:9px}
.et-read:not(.bad) .et-msg b{color:var(--pg-measured)}
.et-who{margin:0 0 7px;font-size:14px;color:var(--pg-fg);font-weight:600}
.et-next{margin:0;font-size:14px;line-height:1.6;color:var(--pg-body)}
</style>
