<script setup>
// The frame shared by every stepped figure on this site: a source pane, a stage
// the figure draws itself, and an answer pane that states what the graph holds —
// then re-asks the same query against the same published file, here, in the
// reader's browser, and says whether the answer came back identical.
//
// A figure supplies `steps` (each naming a file, a query and the answer this
// page claims) plus a #stage slot. Everything else is this component.
import { ref, shallowRef, computed, onMounted, onBeforeUnmount } from 'vue'

const props = defineProps({
  steps:       { type: Array,  required: true },
  source:      { type: Array,  default: () => [] },
  sourceTitle: { type: String, default: 'SOURCE' },
  outTitle:    { type: String, default: 'WHAT THE GRAPH HOLDS' },
  prefixes:    { type: String, default: '' },
  interval:    { type: Number, default: 5200 },
  viewBox:     { type: String, default: '0 0 760 310' },
  // Most figures re-ask to CONFIRM. Some re-ask to show a DIVERGENCE, where the
  // claim is that the two engines differ — so the label has to be overridable.
  // A figure that does both within one run overrides it per step, via `step.ck`.
  ckLabel:     { type: String, default: 'the same answer, asked again here' },
})

const at      = ref(0)
const playing = ref(true)
const cur     = computed(() => props.steps[at.value])
// A step may carry its own `ck` label; otherwise the figure-wide one stands.
const ckText  = computed(() => cur.value.ck || props.ckLabel)
const live    = shallowRef(null)          // { ok, ms, rows } | { err } | null
const engine  = ref('starting')           // starting | ready | off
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
// ontosys returns term objects, not strings — read the value off each cell.
const val = (t) => t == null ? '' : (typeof t === 'object' ? t.value : String(t))

async function verify () {
  if (engine.value !== 'ready') return
  const step = cur.value; live.value = null
  try {
    await call({ type:'load', name: step.file, url: `/graphs/${step.file}` })
    const r = await call({ type:'query', name: step.file, sparql: props.prefixes + step.q, limit: 50 })
    if (step !== cur.value) return                        // the figure moved on
    if (step.expect.ask !== undefined) {                  // ASK answers a boolean
      live.value = { ok: r.answer.boolean === step.expect.ask, ms: r.ms }
      return
    }
    const got = (r.answer.rows || []).map(row => step.expect.vars.map(v => val(row[v])))
    live.value = { ok: same(got, step.expect.rows), ms: r.ms, rows: got }
  } catch (e) { live.value = { err: e.message } }
}
function go (i) { at.value = (i + props.steps.length) % props.steps.length; verify() }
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
  timer = setInterval(tick, props.interval)
})
onBeforeUnmount(() => { clearInterval(timer); worker?.terminate() })

const short = (s) => String(s)
  .replace('http://example.org/', 'ex:')
  .replace('http://xmlns.com/foaf/0.1/', 'foaf:')
  .replace('http://www.w3.org/1999/02/22-rdf-syntax-ns#', 'rdf:')
  .replace('http://www.w3.org/2000/01/rdf-schema#', 'rdfs:')

defineExpose({ at, cur })
</script>

<template>
<div class="sf">
  <div class="sf-grid" :class="{ 'no-src': !source.length }">
    <div class="sf-pane sf-stage">
      <svg :viewBox="viewBox" role="img" :aria-label="`${cur.lead} ${cur.cap}`">
        <slot name="stage" :step="cur" :at="at"/>
      </svg>
    </div>

    <div v-if="source.length" class="sf-pane sf-src">
      <p class="sf-h">{{ sourceTitle }}</p>
      <pre><code><span v-for="(l,i) in source" :key="i" :class="['ln', { hi: (cur.hi || []).includes(i), fut: (cur.fut || []).includes(i) }]"><i>{{ String(i+1).padStart(2,' ') }}</i>{{ l }}
</span></code></pre>
    </div>

    <div class="sf-pane sf-out">
      <p class="sf-h">{{ outTitle }}</p>
      <p v-if="engine === 'ready' && live && live.ok" class="sf-ck ok">✓ {{ ckText }} in {{ live.ms }} ms</p>
      <p v-else-if="engine === 'ready' && live && live.ok === false" class="sf-ck no">✗ this browser got a different answer</p>
      <p v-else-if="live && live.err" class="sf-ck off">could not re-ask: {{ live.err }}</p>
      <p v-else-if="engine === 'off'" class="sf-ck off">stated when this page was built; no engine here to re-ask</p>
      <p v-else class="sf-ck wait">asking again, here…</p>
      <pre class="sf-q"><code>{{ cur.q }}</code></pre>
      <p class="sf-file">over <code>{{ cur.file }}</code></p>
      <p v-if="cur.expect.ask !== undefined" class="sf-bool">
        <span class="sf-bk">{{ String(cur.expect.ask) }}</span>
        <span class="sf-bn">one boolean, for the whole graph</span>
      </p>
      <table v-else class="sf-a">
        <thead><tr><th v-for="v in cur.expect.vars" :key="v">{{ v }}</th></tr></thead>
        <tbody>
          <tr v-for="(row,i) in cur.expect.rows" :key="i"><td v-for="(c,j) in row" :key="j">{{ short(c) }}</td></tr>
          <tr v-if="!cur.expect.rows.length"><td :colspan="cur.expect.vars.length" class="none">no rows — and that is an answer</td></tr>
        </tbody>
      </table>
    </div>
  </div>

  <div class="sf-bar">
    <button type="button" class="sf-b" @click="playing = !playing">{{ playing ? 'Pause' : 'Play' }}</button>
    <button type="button" class="sf-b i" aria-label="Back a step" @click="playing=false; go(at-1)">‹</button>
    <button type="button" class="sf-b i" aria-label="On a step"   @click="playing=false; go(at+1)">›</button>
    <ol class="sf-seg">
      <li v-for="(s,i) in steps" :key="i" :class="{ on: i <= at, now: i === at }">
        <button type="button" :aria-label="`Step ${i+1}: ${s.lead}`" :aria-current="i === at" @click="playing=false; go(i)"></button>
      </li>
    </ol>
    <button type="button" class="sf-b i" aria-label="From the start" @click="playing=false; go(0)">↺</button>
  </div>

  <p class="sf-cap"><b>{{ cur.lead }}</b> {{ cur.cap }}</p>
</div>
</template>

<style scoped>
.sf{margin:24px 0;border:1px solid var(--pg-rule2);border-radius:12px;overflow:hidden;background:var(--pg-bg2)}
/* These figures live in the prose column, so they size against their own width,
   not the viewport: a viewport query would hand the stage 52px and hide it. */
.sf{container-type:inline-size}
.sf-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:1px;background:var(--pg-rule2)}
@container (min-width:600px){
  .sf-grid{grid-template-columns:minmax(0,1fr) minmax(0,1fr);
           grid-template-areas:'stage stage' 'src out'}
  .sf-grid.no-src{grid-template-areas:'stage' 'out';grid-template-columns:minmax(0,1fr)}
  .sf-stage{grid-area:stage}
  .sf-src{grid-area:src}
  .sf-out{grid-area:out}
}
.sf-pane{background:var(--pg-bg);padding:14px 16px;min-width:0}
.sf-h{font:650 10.5px var(--vp-font-family-base);letter-spacing:.1em;text-transform:uppercase;
  color:var(--pg-label);margin:0 0 10px}

.sf-src pre{margin:0;overflow-x:auto}
.sf-src code{font:400 11px/1.75 var(--vp-font-family-mono);background:none;padding:0;white-space:pre}
.sf-src .ln{display:block;color:var(--pg-dim);transition:color .4s,background .4s;border-radius:3px}
.sf-src .ln i{display:inline-block;width:22px;color:var(--pg-rule2);font-style:normal;user-select:none}
.sf-src .ln.hi{color:var(--pg-fg);background:var(--pg-wash)}
/* a line the file does not hold yet */
.sf-src .ln.fut{opacity:.3}

.sf-stage svg{display:block;width:100%;height:auto}
.sf-stage :slotted(text){font-family:var(--vp-font-family-mono);text-anchor:middle}

.sf-ck{font:650 12px var(--vp-font-family-base);margin:0 0 10px;min-height:17px}
.sf-ck.ok{color:var(--pg-shipped)}
.sf-ck.no{color:var(--pg-err)}
.sf-ck.off,.sf-ck.wait{color:var(--pg-dim);font-weight:400}
.sf-q{margin:0;background:var(--pg-bg2);border:1px solid var(--pg-rule2);border-radius:7px;
  padding:9px 11px;overflow-x:auto}
.sf-q code{font:400 11px/1.6 var(--vp-font-family-mono);background:none;padding:0;color:var(--pg-body);white-space:pre-wrap}
.sf-file{font:400 10.5px var(--vp-font-family-base);color:var(--pg-dim);margin:7px 0 10px}
.sf-file code{font-size:10.5px;background:none;padding:0;color:var(--pg-label)}
.sf-a{width:100%;border-collapse:collapse;font-family:var(--vp-font-family-mono);font-size:11.5px;display:table}
.sf-a th{text-align:left;font-size:9.5px;letter-spacing:.06em;text-transform:uppercase;color:var(--pg-dim);
  border-bottom:1px solid var(--pg-rule2);padding:4px 6px}
.sf-a td{padding:5px 6px;border-bottom:1px solid var(--pg-rule2);color:var(--pg-body)}
.sf-a .none{color:var(--pg-dim);font-style:italic}
.sf-bool{margin:0;display:flex;align-items:baseline;gap:10px}
.sf-bk{font:700 20px var(--vp-font-family-mono);color:var(--pg-err)}
.sf-bn{font-size:11.5px;color:var(--pg-dim)}

.sf-bar{display:flex;gap:8px;align-items:center;padding:10px 16px;background:var(--pg-bg);
  border-top:1px solid var(--pg-rule2)}
.sf-b{font:600 12px var(--vp-font-family-base);color:var(--pg-label);background:var(--pg-bg2);
  border:1px solid var(--pg-rule2);border-radius:6px;padding:5px 12px;cursor:pointer}
.sf-b:hover{color:var(--pg-fg);border-color:var(--pg-accent)}
.sf-b.i{padding:5px 10px;font-size:13px;line-height:1}
.sf-seg{display:flex;gap:5px;flex:1;list-style:none;padding:0;margin:0}
.sf-seg li{flex:1}
.sf-seg button{display:block;width:100%;height:5px;border:0;padding:0;cursor:pointer;border-radius:3px;
  background:var(--pg-rule2);transition:background .3s}
.sf-seg li.on button{background:var(--pg-accent);opacity:.45}
.sf-seg li.now button{opacity:1}
.sf-seg button:focus-visible{outline:2px solid var(--pg-accent);outline-offset:3px}

.sf-cap{margin:0;padding:13px 16px;background:var(--pg-wash);border-top:1px solid var(--pg-rule2);
  font-size:14px;line-height:1.6;color:var(--pg-body)}
.sf-cap b{color:var(--pg-fg)}
@media (prefers-reduced-motion:reduce){.sf-src .ln{transition:none}}
</style>
