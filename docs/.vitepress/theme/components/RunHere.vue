<script setup>
import { ref, shallowRef, onMounted, onBeforeUnmount, computed } from 'vue'

const GRAPHS = {
  'people.asserted.nt': { label: 'as written',  url: '/graphs/people.asserted.nt' },
  'people.inferred.nt': { label: 'after OWL 2 RL', url: '/graphs/people.inferred.nt' },
}
const PRESETS = [
  { name: 'Everyone the graph calls a Person',
    q: `PREFIX foaf: <http://xmlns.com/foaf/0.1/>\nSELECT ?who WHERE { ?who a foaf:Person } ORDER BY ?who` },
  { name: 'Who works on Apollo',
    q: `PREFIX ex: <http://example.org/>\nSELECT ?who WHERE { ?who ex:worksOn ex:apollo }` },
  { name: 'Who is Apollo staffed by',
    q: `PREFIX ex: <http://example.org/>\nSELECT ?who WHERE { ex:apollo ex:staffedBy ?who }` },
  { name: 'Count every triple',
    q: `SELECT (COUNT(*) AS ?triples) WHERE { ?s ?p ?o }` },
]

const state   = ref('starting')     // starting · ready · unsupported
const detail  = ref('')
const ver     = ref('')
const onDisk  = ref(false)
const graph   = ref('people.asserted.nt')
const loaded  = ref({})             // name -> {from, triples, ms}
const sparql  = ref(PRESETS[0].q)
const answer  = shallowRef(null)
const err     = ref('')
const busy    = ref(false)
const took    = ref(null)

let worker = null, seq = 0
const waiting = new Map()

const call = (msg) => new Promise((res, rej) => {
  const id = ++seq; waiting.set(id, { res, rej }); worker.postMessage({ ...msg, id })
})

onMounted(async () => {
  if (typeof WebAssembly !== 'object' || typeof Worker !== 'function') {
    state.value = 'unsupported'; detail.value = 'this browser has no WebAssembly or no Workers'; return
  }
  const timer = setTimeout(() => {
    if (state.value === 'starting') { state.value = 'unsupported'; detail.value = 'the engine did not start within 10 seconds' }
  }, 10000)
  try {
    worker = new Worker(new URL('./ontosys.worker.js', import.meta.url), { type: 'module' })
  } catch (e) {
    clearTimeout(timer); state.value = 'unsupported'; detail.value = e?.message || 'the Worker would not start'; return
  }
  worker.onerror = (e) => {
    clearTimeout(timer); state.value = 'unsupported'
    detail.value = e?.message || 'the Worker failed — a blocked WebAssembly compile looks like this'
  }
  worker.onmessage = ({ data }) => {
    if (data.type === 'ready') {
      clearTimeout(timer); state.value = 'ready'; ver.value = data.version; onDisk.value = data.opfs
      load(graph.value); return
    }
    const w = waiting.get(data.id); if (!w) return
    waiting.delete(data.id)
    data.type === 'failed' ? w.rej(new Error(data.message)) : w.res(data)
  }
})
onBeforeUnmount(() => worker?.terminate())

async function load (name) {
  try { loaded.value = { ...loaded.value, [name]: await call({ type: 'load', name, url: GRAPHS[name].url }) } }
  catch (e) { err.value = e.message }
}
async function pick (name) { graph.value = name; answer.value = null; took.value = null; if (!loaded.value[name]) await load(name) }

async function run () {
  if (state.value !== 'ready' || busy.value) return
  busy.value = true; err.value = ''
  try {
    const r = await call({ type: 'query', name: graph.value, sparql: sparql.value })
    answer.value = r.answer; took.value = r.ms
  } catch (e) { err.value = e.message; answer.value = null }
  finally { busy.value = false }
}
async function forget () {
  await call({ type: 'forget' }); loaded.value = {}; answer.value = null; await load(graph.value)
}

const here = computed(() => loaded.value[graph.value])
const short = (t) => t.type === 'iri' ? (t.label || t.short || t.value) : t.value
</script>

<template>
<div class="rh">
  <div class="rh-bar">
    <span class="rh-dot" :class="state"/>
    <span v-if="state==='starting'" class="rh-s">starting the engine…</span>
    <span v-else-if="state==='unsupported'" class="rh-s">not running here — {{ detail }}</span>
    <template v-else>
      <span class="rh-s">ontosys {{ ver }} · WebAssembly · in a Worker on this page</span>
      <span class="rh-chip" :class="{off:!onDisk}">{{ onDisk ? 'kept on your device' : 'no local storage' }}</span>
    </template>
  </div>

  <div v-if="state==='unsupported'" class="rh-fallback">
    <p>Here is what you would have seen. Asking for everyone the graph calls a <code>foaf:Person</code> returns <b>no rows</b> against the graph as written, and <b>ten</b> after OWL 2 RL reasoning — because nobody typed those triples, and the subclass chain produced them.</p>
    <p>The same query against a real pgRDF database returns the same rows. That is what a specification is for.</p>
  </div>

  <template v-else>
    <div class="rh-pick">
      <button v-for="(g,name) in GRAPHS" :key="name" type="button" class="rh-g"
              :aria-pressed="graph===name" @click="pick(name)">{{ g.label }}</button>
      <span v-if="here" class="rh-meta">{{ here.triples }} triples · {{ here.from }} · {{ here.ms }} ms</span>
    </div>

    <div class="rh-presets">
      <button v-for="p in PRESETS" :key="p.name" type="button" class="rh-p"
              :aria-pressed="sparql===p.q" @click="sparql = p.q">{{ p.name }}</button>
    </div>

    <textarea v-model="sparql" class="rh-ed" rows="4" spellcheck="false" aria-label="SPARQL"></textarea>

    <div class="rh-act">
      <button type="button" class="rh-run" :disabled="busy || !here" @click="run">
        {{ busy ? 'running…' : 'Run it' }}
      </button>
      <span v-if="took !== null" class="rh-took">{{ took }} ms, in this tab</span>
      <button type="button" class="rh-forget" @click="forget">forget what is stored</button>
    </div>

    <p v-if="err" class="rh-err">{{ err }}</p>

    <div v-if="answer" class="rh-out">
      <p v-if="answer.kind==='ask'" class="rh-ask">{{ answer.boolean }}</p>
      <table v-else-if="answer.rows.length">
        <thead><tr><th v-for="v in answer.vars" :key="v">{{ v }}</th></tr></thead>
        <tbody>
          <tr v-for="(row,i) in answer.rows" :key="i">
            <td v-for="v in answer.vars" :key="v">{{ row[v] ? short(row[v]) : '' }}</td>
          </tr>
        </tbody>
      </table>
      <p v-else class="rh-none">No rows. <b>That is an answer</b>, not a failure.</p>
      <p v-if="answer.rows" class="rh-n">{{ answer.rows.length }} row{{ answer.rows.length===1?'':'s' }}<span v-if="answer.truncated"> · truncated</span></p>
    </div>
  </template>
</div>
</template>

<style scoped>
.rh{margin:22px 0;border:1px solid var(--pg-rule2);border-radius:12px;padding:16px;background:var(--pg-card)}
.rh-bar{display:flex;align-items:center;gap:9px;flex-wrap:wrap;margin-bottom:14px}
.rh-dot{width:9px;height:9px;border-radius:50%;background:var(--pg-dim)}
.rh-dot.ready{background:var(--pg-shipped)} .rh-dot.unsupported{background:var(--pg-err)}
.rh-s{font-size:13px;color:var(--pg-label);font-family:var(--vp-font-family-mono)}
.rh-chip{font-size:11px;letter-spacing:.05em;text-transform:uppercase;color:var(--pg-t-pred);
  border:1px solid var(--pg-t-pred);border-radius:5px;padding:2px 7px}
.rh-chip.off{color:var(--pg-dim);border-color:var(--pg-rule2)}
.rh-fallback{font-size:14.5px;line-height:1.6;color:var(--pg-body)}
.rh-pick,.rh-presets,.rh-act{display:flex;gap:7px;flex-wrap:wrap;align-items:center}
.rh-pick{margin-bottom:10px} .rh-presets{margin-bottom:10px}
.rh-g,.rh-p{font:600 12.5px var(--vp-font-family-base);color:var(--pg-label);background:var(--pg-bg);
  border:1px solid var(--pg-rule2);border-radius:999px;padding:6px 13px;cursor:pointer;transition:.15s}
.rh-g:hover,.rh-p:hover{color:var(--pg-fg);border-color:var(--pg-accent)}
.rh-g[aria-pressed="true"]{background:var(--pg-accent);color:var(--pg-on-accent);border-color:var(--pg-accent)}
.rh-p[aria-pressed="true"]{background:var(--pg-wash);color:var(--pg-fg);border-color:var(--pg-accent)}
.rh-meta{font-size:12px;color:var(--pg-dim);font-family:var(--vp-font-family-mono)}
.rh-ed{width:100%;font:400 13px/1.6 var(--vp-font-family-mono);color:var(--pg-fg);
  background:var(--pg-bg);border:1px solid var(--pg-rule2);border-radius:9px;padding:11px 13px;resize:vertical}
.rh-ed:focus{outline:none;border-color:var(--pg-accent)}
.rh-act{margin-top:10px}
.rh-run{font:600 13px var(--vp-font-family-base);background:var(--pg-accent);color:var(--pg-on-accent);
  border:0;border-radius:999px;padding:8px 20px;cursor:pointer}
.rh-run:disabled{opacity:.5;cursor:default}
.rh-took{font:400 12.5px var(--vp-font-family-mono);color:var(--pg-t-pred)}
.rh-forget{margin-left:auto;font:400 12px var(--vp-font-family-base);color:var(--pg-dim);
  background:none;border:0;cursor:pointer;text-decoration:underline}
.rh-err{font:400 13px var(--vp-font-family-mono);color:var(--pg-err);margin:10px 0 0;
  border-left:2px solid var(--pg-err);padding-left:11px}
.rh-out{margin-top:14px}
.rh-out table{width:100%;font-size:13px;border-collapse:collapse;display:table}
.rh-out th{text-align:left;font:600 11px var(--vp-font-family-base);letter-spacing:.08em;
  text-transform:uppercase;color:var(--pg-label);padding:5px 9px;border-bottom:1px solid var(--pg-rule2)}
.rh-out td{padding:5px 9px;border-bottom:1px solid var(--pg-rule);font-family:var(--vp-font-family-mono);font-size:12.5px}
.rh-ask{font:700 20px var(--vp-font-family-mono);color:var(--pg-accent);margin:0}
.rh-none{font-size:14px;color:var(--pg-label);margin:0}
.rh-none b{color:var(--pg-fg)}
.rh-n{font-size:12px;color:var(--pg-dim);margin:8px 0 0}
</style>
