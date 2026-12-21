<script setup>
import { ref, shallowRef, computed, onMounted, onBeforeUnmount } from 'vue'

// Ten triples, three rounds, six steps. Every step names a published file and a
// query; the browser re-asks that query against that file and says whether the
// answer matches the one stated here.
const SRC = [
  'ex:Engineer rdfs:subClassOf foaf:Person .',
  'foaf:Person rdfs:subClassOf foaf:Agent .',
  'ex:worksOn rdfs:domain foaf:Person .',
  'ex:worksOn rdfs:range ex:Project .',
  'ex:staffedBy owl:inverseOf ex:worksOn .',
  '',
  'ex:alice a ex:Engineer ;',
  '  foaf:name "Alice" ;',
  '  ex:worksOn ex:apollo .',
  '',
  'ex:bob foaf:name "Bob" ;',
  '  ex:worksOn ex:apollo .',
]

const PRE = `PREFIX ex:   <http://example.org/>
PREFIX foaf: <http://xmlns.com/foaf/0.1/>
`
const STEPS = [
  { file:'tiny.r0.nt', hi:[0,1,2,3,4,6,7,8,10,11], round:0,
    lead:'A file.', cap:'Ten triples, exactly as written. Five say what the vocabulary means; five are about Alice, Bob and a project.',
    q:'SELECT (COUNT(*) AS ?triples) WHERE { ?s ?p ?o }',
    expect:{ vars:['triples'], rows:[['10']] } },
  { file:'tiny.r0.nt', hi:[0], round:0,
    lead:'An axiom that has not acted yet.', cap:'ex:Engineer is a subclass of foaf:Person, and it is right there in the file. Ask for people anyway and the graph has none.',
    q:'SELECT ?who WHERE { ?who a foaf:Person } ORDER BY ?who',
    expect:{ vars:['who'], rows:[] } },
  { file:'tiny.r0.nt', hi:[10,11], round:0,
    lead:'And Bob was never declared anything.', cap:'No rdf:type for Bob anywhere in the file. He has a name and he works on a project, and that is all anyone said about him.',
    q:'SELECT ?type WHERE { ex:bob a ?type }',
    expect:{ vars:['type'], rows:[] } },
  { file:'tiny.r1.nt', hi:[0,2,3,4], round:1,
    lead:'One round.', cap:'Six new triples. Alice is a Person because she is an Engineer. Bob is a Person because ex:worksOn says its subjects are — nobody had to type him. The project is typed by the same rule from the other end.',
    q:'SELECT ?who WHERE { ?who a foaf:Person } ORDER BY ?who',
    expect:{ vars:['who'], rows:[['http://example.org/alice'],['http://example.org/bob']] } },
  { file:'tiny.r2.nt', hi:[1], round:2,
    lead:'A second round, on the first round’s output.', cap:'foaf:Person is a subclass of foaf:Agent, and there were no Persons until round one made two. This round could not have run first.',
    q:'SELECT ?who WHERE { ?who a foaf:Agent } ORDER BY ?who',
    expect:{ vars:['who'], rows:[['http://example.org/alice'],['http://example.org/bob']] } },
  { file:'tiny.r2.nt', hi:[], round:2, settled:true,
    lead:'A third round changes nothing.', cap:'Every rule fired against all eighteen triples and produced none. That is the fixpoint — not a number anybody chose, but the point where asking again stops changing the answer.',
    q:'SELECT (COUNT(*) AS ?triples) WHERE { ?s ?p ?o }',
    expect:{ vars:['triples'], rows:[['18']] } },
]

// stage geometry
const CLS = [
  { id:'Engineer', t:'ex:Engineer', x:20,  w:106 },
  { id:'Person',   t:'foaf:Person', x:206, w:108 },
  { id:'Agent',    t:'foaf:Agent',  x:404, w:100 },
  { id:'Project',  t:'ex:Project',  x:614, w:100 },
]
const IND = [
  { id:'alice',  t:'ex:alice',  x:26,  w:88 },
  { id:'bob',    t:'ex:bob',    x:228, w:74 },
  { id:'apollo', t:'ex:apollo', x:600, w:96 },
]
const CY = 120, IY = 250, H = 32
const cx = (n) => n.x + n.w / 2
const byId = (a, id) => a.find(n => n.id === id)
// from, to, label, the round it appears in
const EDGES = [
  { a:'Engineer', b:'Person',  k:'cls', l:'subClassOf', r:0 },
  { a:'Person',   b:'Agent',   k:'cls', l:'subClassOf', r:0 },
  { a:'Engineer', b:'Agent',   k:'arc', l:'subClassOf', r:1 },
  { a:'alice',    b:'Engineer',k:'typ', l:'a',          r:0 },
  { a:'alice',    b:'Person',  k:'typ', l:'a',          r:1 },
  { a:'bob',      b:'Person',  k:'typ', l:'a',          r:1 },
  { a:'apollo',   b:'Project', k:'typ', l:'a',          r:1 },
  { a:'alice',    b:'Agent',   k:'typ', l:'a',          r:2 },
  { a:'bob',      b:'Agent',   k:'typ', l:'a',          r:2 },
  { a:'bob',      b:'apollo',  k:'ind', l:'worksOn',    r:0 },
]
function path (e) {
  if (e.k === 'cls') { const A=byId(CLS,e.a), B=byId(CLS,e.b); return `M${A.x+A.w} ${CY+H/2} L${B.x} ${CY+H/2}` }
  if (e.k === 'arc') { const A=byId(CLS,e.a), B=byId(CLS,e.b); return `M${cx(A)} ${CY} C${cx(A)} ${CY-62} ${cx(B)} ${CY-62} ${cx(B)} ${CY}` }
  if (e.k === 'ind') { const A=byId(IND,e.a), B=byId(IND,e.b); return `M${A.x+A.w} ${IY+H/2} L${B.x} ${IY+H/2}` }
  const A=byId(IND,e.a), B=byId(CLS,e.b); return `M${cx(A)} ${IY} L${cx(B)} ${CY+H}`
}
const mid = (e) => {
  if (e.k === 'cls') { const A=byId(CLS,e.a), B=byId(CLS,e.b); return { x:(A.x+A.w+B.x)/2, y:CY+H/2-7 } }
  if (e.k === 'arc') { const A=byId(CLS,e.a), B=byId(CLS,e.b); return { x:(cx(A)+cx(B))/2, y:CY-50 } }
  if (e.k === 'ind') { const A=byId(IND,e.a), B=byId(IND,e.b); return { x:(A.x+A.w+B.x)/2, y:IY+H/2-7 } }
  const A=byId(IND,e.a), B=byId(CLS,e.b); return { x:(cx(A)+cx(B))/2 - 10, y:(IY+CY+H)/2 }
}

const at      = ref(0)
const playing = ref(true)
const cur     = computed(() => STEPS[at.value])
const live    = shallowRef(null)      // { ok, ms, rows } | { err } | null
const engine  = ref('starting')       // starting | ready | off
let worker = null, seq = 0, timer = null
const pending = new Map()

function call (msg) {
  return new Promise((res, rej) => {
    const id = ++seq; pending.set(id, { res, rej })
    worker.postMessage({ ...msg, id })
    setTimeout(() => { if (pending.delete(id)) rej(new Error('timed out')) }, 12000)
  })
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)

async function verify () {
  if (engine.value !== 'ready') return
  const step = cur.value; live.value = null
  try {
    await call({ type:'load', name: step.file, url: `/graphs/${step.file}` })
    const r = await call({ type:'query', name: step.file, sparql: PRE + step.q, limit: 50 })
    const val = (t) => t == null ? '' : (typeof t === 'object' ? t.value : String(t))
    const got = (r.answer.rows || []).map(row => step.expect.vars.map(v => val(row[v])))
    if (step !== cur.value) return                       // the figure moved on
    live.value = { ok: same(got, step.expect.rows), ms: r.ms, rows: got }
  } catch (e) { live.value = { err: e.message } }
}
function go (i) { at.value = (i + STEPS.length) % STEPS.length; verify() }
function tick () { if (playing.value) go(at.value + 1) }

onMounted(() => {
  if (typeof Worker === 'undefined' || typeof WebAssembly === 'undefined') { engine.value = 'off'; return }
  try {
    worker = new Worker(new URL('./ontosys.worker.js', import.meta.url), { type:'module' })
    worker.onerror = () => { engine.value = 'off' }
    worker.onmessage = ({ data }) => {
      if (data.type === 'ready') { engine.value = 'ready'; verify(); return }
      const p = pending.get(data.id); if (!p) return
      pending.delete(data.id)
      data.type === 'failed' ? p.rej(new Error(data.message)) : p.res(data)
    }
    setTimeout(() => { if (engine.value === 'starting') engine.value = 'off' }, 12000)
  } catch { engine.value = 'off' }
  timer = setInterval(tick, 5200)
})
onBeforeUnmount(() => { clearInterval(timer); worker?.terminate() })

const shown = (r) => r <= cur.value.round
const short = (s) => String(s).replace('http://example.org/','ex:').replace('http://xmlns.com/foaf/0.1/','foaf:')
</script>

<template>
<div class="wr">
  <div class="wr-grid">
    <div class="wr-pane wr-src">
      <p class="wr-h">TINY.TTL</p>
      <pre><code><span v-for="(l,i) in SRC" :key="i" :class="['ln', { hi: cur.hi.includes(i) }]"><i>{{ String(i+1).padStart(2,' ') }}</i>{{ l }}
</span></code></pre>
    </div>

    <div class="wr-pane wr-stage">
      <svg viewBox="0 0 760 310" role="img"
           :aria-label="`The graph after ${cur.lead} ${cur.cap}`">
        <defs>
          <marker id="wrA" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M0 0 L8 4 L0 8 z" fill="currentColor"/>
          </marker>
        </defs>
        <g v-for="(e,i) in EDGES" :key="i" :class="['ed', e.k, { on: shown(e.r), fresh: e.r === cur.round && e.r > 0 && !cur.settled, drv: e.r > 0 }]">
          <path :d="path(e)" marker-end="url(#wrA)"/>
          <text :x="mid(e).x" :y="mid(e).y">{{ e.l }}</text>
        </g>
        <g v-for="n in CLS" :key="n.id" class="nd cls">
          <rect :x="n.x" :y="CY" :width="n.w" :height="H" rx="7"/>
          <text :x="cx(n)" :y="CY + 21">{{ n.t }}</text>
        </g>
        <g v-for="n in IND" :key="n.id" class="nd ind">
          <rect :x="n.x" :y="IY" :width="n.w" :height="H" rx="7"/>
          <text :x="cx(n)" :y="IY + 21">{{ n.t }}</text>
        </g>
        <text class="wr-omit" x="20" y="302">{{ cur.round >= 1 ? 'ex:alice ex:worksOn ex:apollo and 2 inverse edges are in the graph, not drawn'
                                                              : 'ex:alice ex:worksOn ex:apollo is in the graph, not drawn' }}</text>
      </svg>
    </div>

    <div class="wr-pane wr-out">
      <p class="wr-h">WHAT THE GRAPH HOLDS</p>
      <p v-if="engine === 'ready' && live && live.ok" class="wr-ck ok">✓ the same answer, asked again here in {{ live.ms }} ms</p>
      <p v-else-if="engine === 'ready' && live && live.ok === false" class="wr-ck no">✗ this browser got a different answer</p>
      <p v-else-if="live && live.err" class="wr-ck off">could not re-ask: {{ live.err }}</p>
      <p v-else-if="engine === 'off'" class="wr-ck off">stated when this page was built; no engine here to re-ask</p>
      <p v-else class="wr-ck wait">asking again, here…</p>
      <pre class="wr-q"><code>{{ cur.q }}</code></pre>
      <p class="wr-file">over <code>{{ cur.file }}</code></p>
      <table class="wr-a">
        <thead><tr><th v-for="v in cur.expect.vars" :key="v">{{ v }}</th></tr></thead>
        <tbody>
          <tr v-for="(row,i) in cur.expect.rows" :key="i"><td v-for="(c,j) in row" :key="j">{{ short(c) }}</td></tr>
          <tr v-if="!cur.expect.rows.length"><td :colspan="cur.expect.vars.length" class="none">no rows — and that is an answer</td></tr>
        </tbody>
      </table>
    </div>
  </div>

  <div class="wr-bar">
    <button type="button" class="wr-b" @click="playing = !playing">{{ playing ? 'Pause' : 'Play' }}</button>
    <button type="button" class="wr-b i" aria-label="Back a step" @click="playing=false; go(at-1)">‹</button>
    <button type="button" class="wr-b i" aria-label="On a step"   @click="playing=false; go(at+1)">›</button>
    <ol class="wr-seg">
      <li v-for="(s,i) in STEPS" :key="i" :class="{ on: i <= at, now: i === at }">
        <button type="button" :aria-label="`Step ${i+1}: ${s.lead}`" :aria-current="i === at" @click="playing=false; go(i)"></button>
      </li>
    </ol>
    <button type="button" class="wr-b i" aria-label="From the start" @click="playing=false; go(0)">↺</button>
  </div>

  <p class="wr-cap"><b>{{ cur.lead }}</b> {{ cur.cap }}</p>
</div>
</template>

<style scoped>
.wr{margin:24px 0;border:1px solid var(--pg-rule2);border-radius:12px;overflow:hidden;background:var(--pg-bg2)}
.wr-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:1px;background:var(--pg-rule2)}
@media (min-width:1080px){.wr-grid{grid-template-columns:332px minmax(0,1fr) 300px}}
.wr-pane{background:var(--pg-bg);padding:14px 16px;min-width:0}
.wr-h{font:650 10.5px var(--vp-font-family-base);letter-spacing:.1em;text-transform:uppercase;
  color:var(--pg-label);margin:0 0 10px}

.wr-src pre{margin:0;overflow-x:auto}
.wr-src code{font:400 11px/1.75 var(--vp-font-family-mono);background:none;padding:0;white-space:pre}
.wr-src .ln{display:block;color:var(--pg-dim);transition:color .4s,background .4s;border-radius:3px}
.wr-src .ln i{display:inline-block;width:22px;color:var(--pg-rule2);font-style:normal;user-select:none}
.wr-src .ln.hi{color:var(--pg-fg);background:var(--pg-wash)}

.wr-stage svg{display:block;width:100%;height:auto}
.wr-stage text{font-family:var(--vp-font-family-mono);text-anchor:middle}
.nd rect{fill:var(--pg-bg2);stroke:var(--pg-rule2);stroke-width:1.4}
.nd text{font-size:12px;fill:var(--pg-fg)}
.nd.cls rect{stroke:var(--pg-t-class)}
.nd.cls text{fill:var(--pg-t-class)}
.ed{color:var(--pg-rule2);opacity:0;transition:opacity .5s}
.ed.on{opacity:1}
.ed path{fill:none;stroke:currentColor;stroke-width:1.5}
.ed text{font-size:9.5px;fill:currentColor}
.ed.on{color:var(--pg-dim)}
.ed.on.drv{color:var(--pg-accent)}
.ed.on.drv path{stroke-dasharray:5 3}
.ed.on.fresh{color:var(--pg-accent)}
.ed.on.fresh path{stroke-width:2.2}
.wr-omit{font-size:9.5px;fill:var(--pg-dim);text-anchor:start}

.wr-ck{font:650 12px var(--vp-font-family-base);margin:0 0 10px;min-height:17px}
.wr-ck.ok{color:var(--pg-shipped)}
.wr-ck.no{color:var(--pg-err)}
.wr-ck.off,.wr-ck.wait{color:var(--pg-dim);font-weight:400}
.wr-q{margin:0;background:var(--pg-bg2);border:1px solid var(--pg-rule2);border-radius:7px;
  padding:9px 11px;overflow-x:auto}
.wr-q code{font:400 11px/1.6 var(--vp-font-family-mono);background:none;padding:0;color:var(--pg-body);white-space:pre-wrap}
.wr-file{font:400 10.5px var(--vp-font-family-base);color:var(--pg-dim);margin:7px 0 10px}
.wr-file code{font-size:10.5px;background:none;padding:0;color:var(--pg-label)}
.wr-a{width:100%;border-collapse:collapse;font-family:var(--vp-font-family-mono);font-size:11.5px;display:table}
.wr-a th{text-align:left;font-size:9.5px;letter-spacing:.06em;text-transform:uppercase;color:var(--pg-dim);
  border-bottom:1px solid var(--pg-rule2);padding:4px 6px}
.wr-a td{padding:5px 6px;border-bottom:1px solid var(--pg-rule2);color:var(--pg-body)}
.wr-a .none{color:var(--pg-dim);font-style:italic}

.wr-bar{display:flex;gap:8px;align-items:center;padding:10px 16px;background:var(--pg-bg);
  border-top:1px solid var(--pg-rule2)}
.wr-b{font:600 12px var(--vp-font-family-base);color:var(--pg-label);background:var(--pg-bg2);
  border:1px solid var(--pg-rule2);border-radius:6px;padding:5px 12px;cursor:pointer}
.wr-b:hover{color:var(--pg-fg);border-color:var(--pg-accent)}
.wr-b.i{padding:5px 10px;font-size:13px;line-height:1}
.wr-seg{display:flex;gap:5px;flex:1;list-style:none;padding:0;margin:0}
.wr-seg li{flex:1}
.wr-seg button{display:block;width:100%;height:5px;border:0;padding:0;cursor:pointer;border-radius:3px;
  background:var(--pg-rule2);transition:background .3s}
.wr-seg li.on button{background:var(--pg-accent);opacity:.45}
.wr-seg li.now button{opacity:1}
.wr-seg button:focus-visible{outline:2px solid var(--pg-accent);outline-offset:3px}

.wr-cap{margin:0;padding:13px 16px;background:var(--pg-wash);border-top:1px solid var(--pg-rule2);
  font-size:14px;line-height:1.6;color:var(--pg-body)}
.wr-cap b{color:var(--pg-fg)}
@media (prefers-reduced-motion:reduce){.ed,.wr-src .ln{transition:none}}
</style>
