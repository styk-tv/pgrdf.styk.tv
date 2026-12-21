<script setup>
import { ref, computed, onBeforeUnmount } from 'vue'

const STAGES = [
  { id:'import',      title:'import',      sub:'bytes become triples' },
  { id:'materialize', title:'materialize', sub:'what follows is written down' },
  { id:'validate',    title:'validate',    sub:'judged against shapes' },
  { id:'checkpoint',  title:'checkpoint',  sub:'frozen, and it names why' },
]

// Four runs. One finishes; three stop, each at a different stage and for a different reason.
const RUNS = {
  clean: {
    label: 'a clean run',
    steps: [
      { stage:'import',      out:'78 triples',      note:'Turtle parsed, nothing inferred yet.' },
      { stage:'materialize', out:'124 triples',     note:'46 added by OWL 2 RL. The graph now states what it always implied.' },
      { stage:'validate',    out:'conforms · 10 judged', note:'Ten nodes were in scope and all ten met their shape.' },
      { stage:'checkpoint',  out:'frozen',          note:'The lock records the shapes graph, the verdict, the focus count and the time.' },
    ],
  },
  skipped: {
    label: 'validate without reasoning',
    steps: [
      { stage:'import',      out:'78 triples', note:'Same load as before.' },
      { stage:'materialize', skip:true,        note:'Skipped — the caller went straight to validation.' },
      { stage:'validate',    refuse:{
          who:'console', kind:'policy', name:'lifecycle ordering',
          cure:'import → materialize → validate → checkpoint',
          note:'Nothing ran. The order is enforced, not recommended, so this never becomes a misleading green tick.' } },
    ],
  },
  vacuous: {
    label: 'shapes that match nothing',
    steps: [
      { stage:'import',      out:'78 triples', note:'A graph with no foaf:Person in it.' },
      { stage:'materialize', out:'78 triples', note:'Nothing was derivable — no subclass axiom put anybody in the shape\u2019s class.' },
      { stage:'validate',    out:'VACUOUS · 0 judged', warn:true,
                             note:'The engine answered conforms:true, correctly. The console counted zero focus nodes and named the run.' },
      { stage:'checkpoint',  refuse:{
          who:'console', kind:'policy', name:'not validated',
          cure:'validate against shapes that select something',
          note:'The boolean said true the whole way. The next step refused anyway — which is why this protection does not depend on anyone reading carefully.' } },
    ],
  },
  locked: {
    label: 'writing to a frozen graph',
    steps: [
      { stage:'import', refuse:{
          who:'database', kind:'engine', name:'55P03',
          cure:'unlock the graph, with a reason, or import into a new one',
          note:'This one is the database declining, not the console. It carries an SQLSTATE because the engine was reached and said no.' } },
    ],
  },
}

const run    = ref('clean')
const at     = ref(-1)          // index into the current run's steps
const tail   = ref(false)       // the last step has finished running
const timers = []
const clear  = () => { while (timers.length) clearTimeout(timers.pop()) }
onBeforeUnmount(clear)

const steps = computed(() => RUNS[run.value].steps)
const done  = computed(() => at.value >= steps.value.length - 1)

function start () {
  clear(); at.value = -1; tail.value = false
  steps.value.forEach((_, i) => timers.push(setTimeout(() => { at.value = i }, 620 * (i + 1))))
  timers.push(setTimeout(() => { tail.value = true }, 620 * (steps.value.length + 1)))
}
function pick (k) { run.value = k; clear(); at.value = -1; tail.value = false }

const stepFor = (id) => steps.value.find(s => s.stage === id)
const indexOf = (id) => steps.value.findIndex(s => s.stage === id)

function stateOf (id) {
  const i = indexOf(id)
  if (i === -1) return 'absent'                       // this run never reaches the stage
  const s = steps.value[i]
  const settled = s.refuse ? 'refused' : s.skip ? 'skipped' : s.warn ? 'warn' : 'done'
  if (at.value < i) return 'idle'
  if (at.value === i && !tail.value) return s.refuse || s.skip ? settled : 'running'
  return settled
}
const flowing = (i) => at.value >= i && !['refused','absent'].includes(stateOf(STAGES[i].id))
const current = computed(() => at.value >= 0 ? steps.value[at.value] : null)
const X = [10, 200, 390, 580]
</script>

<template>
<div class="lp">
  <div class="lp-pick">
    <button v-for="(r,k) in RUNS" :key="k" type="button" class="lp-r" :aria-pressed="run===k" @click="pick(k)">{{ r.label }}</button>
    <button type="button" class="lp-go" @click="start">{{ at >= 0 && !done ? 'running…' : 'Run it' }}</button>
  </div>

  <svg class="lp-svg" viewBox="0 0 760 170" role="img"
       aria-label="The import, materialize, validate and checkpoint stages, and where a run stops">
    <g v-for="(s,i) in STAGES" :key="s.id" :class="['st', stateOf(s.id)]">
      <rect class="box" :x="X[i]" y="24" width="170" height="104" rx="11"/>
      <g class="cog" :style="{ transformOrigin: (X[i]+146)+'px 48px' }">
        <path d="M0 -8 L2.4 -7.4 3.6 -9.6 6.2 -8.3 5.6 -5.8 7.6 -4 9.8 -5 10.8 -2.3 8.6 -1 8.6 1.4 10.8 2.7 9.6 5.3 7.3 4.6 5.6 6.4 6.4 8.7 3.8 9.8 2.4 7.6 0 7.9 -2.4 9.8 -4.3 8 -3.4 5.8 -5.2 4.2 -7.5 5 -8.6 2.4 -6.5 1 -6.7 -1.4 -8.8 -2.7 -7.7 -5.3 -5.3 -4.6 -3.8 -6.5 -4.6 -8.7 -2 -9.7 Z"
              :transform="'translate('+(X[i]+146)+',48)'"/>
        <circle :cx="X[i]+146" cy="48" r="2.6" class="cog-h"/>
      </g>
      <text class="t" :x="X[i]+16" y="54">{{ s.title }}</text>
      <text class="sub" :x="X[i]+16" y="72">{{ s.sub }}</text>
      <text class="out" :x="X[i]+16" y="104">{{
        stateOf(s.id)==='refused' ? 'refused'
        : stateOf(s.id)==='skipped' ? 'skipped'
        : (at >= indexOf(s.id) && indexOf(s.id) !== -1 ? (stepFor(s.id)?.out || '') : '') }}</text>
      <path v-if="stateOf(s.id)==='refused'" class="stop"
            :d="`M${X[i]+150} 96 l10 10 M${X[i]+160} 96 l-10 10`"/>
    </g>

    <g v-for="i in 3" :key="'c'+i" :class="['ch', { on: flowing(i-1) && stateOf(STAGES[i].id) !== 'absent' }]">
      <path class="wire" :d="`M${X[i-1]+170} 76 L${X[i]} 76`"/>
      <circle class="pip" r="3.5" :cx="X[i-1]+170" cy="76">
        <animate attributeName="cx" :from="X[i-1]+170" :to="X[i]" dur="0.62s" repeatCount="indefinite"/>
      </circle>
    </g>
  </svg>

  <div class="lp-read" :class="{ bad: current?.refuse, warn: current?.warn }">
    <template v-if="!current">
      <p class="lp-k">four stages, one order</p>
      <p class="lp-t">Pick a run and press <b>Run it</b>. Three of the four stop before the end, each at a different stage and for a different reason.</p>
    </template>
    <template v-else-if="current.refuse">
      <p class="lp-k">{{ current.refuse.who === 'console' ? 'the console refused' : 'the database refused' }}</p>
      <p class="lp-t"><b>{{ current.refuse.name }}</b> — {{ current.refuse.kind === 'engine' ? 'an SQLSTATE, because the engine was reached' : 'a policy name, and no SQLSTATE' }}.</p>
      <p class="lp-cure"><span class="lp-ck">cure</span> {{ current.refuse.cure }}</p>
      <p class="lp-t dim">{{ current.refuse.note }}</p>
    </template>
    <template v-else>
      <p class="lp-k">{{ current.stage }}{{ current.skip ? ' — skipped' : '' }}</p>
      <p class="lp-t">{{ current.note }}</p>
    </template>
  </div>
</div>
</template>

<style scoped>
.lp{margin:22px 0}
.lp-pick{display:flex;gap:7px;flex-wrap:wrap;align-items:center;margin-bottom:14px}
.lp-r{font:600 12.5px var(--vp-font-family-base);color:var(--pg-label);background:var(--pg-bg);
  border:1px solid var(--pg-rule2);border-radius:999px;padding:6px 13px;cursor:pointer;transition:.15s}
.lp-r:hover{color:var(--pg-fg);border-color:var(--pg-accent)}
.lp-r[aria-pressed="true"]{background:var(--pg-wash);color:var(--pg-fg);border-color:var(--pg-accent)}
.lp-go{margin-left:auto;font:600 13px var(--vp-font-family-base);background:var(--pg-accent);
  color:var(--pg-on-accent);border:0;border-radius:999px;padding:7px 20px;cursor:pointer}
.lp-svg{display:block;width:100%;height:auto}
.lp-svg text{font-family:var(--vp-font-family-mono)}
.lp-svg .box{fill:var(--pg-bg2);stroke:var(--pg-rule2);stroke-width:1.4;transition:.3s}
.lp-svg .t{font-size:14px;font-weight:600;fill:var(--pg-dim);transition:fill .3s}
.lp-svg .sub{font-size:10.5px;fill:var(--pg-dim);transition:fill .3s}
.lp-svg .out{font-size:12px;fill:var(--pg-accent);opacity:0;transition:opacity .3s}
.lp-svg .cog{fill:var(--pg-rule2);transition:fill .3s}
.lp-svg .cog-h{fill:var(--pg-bg2)}
.lp-svg .stop{stroke:var(--pg-err);stroke-width:2.4;stroke-linecap:round;fill:none}

.st.idle .box{opacity:.55}
.st.absent{opacity:.22}
.st.running .box{stroke:var(--pg-accent);stroke-width:2.2;fill:var(--pg-wash)}
.st.running .t{fill:var(--pg-fg)} .st.running .sub{fill:var(--pg-label)}
.st.running .cog{fill:var(--pg-accent);animation:spin 1.1s linear infinite}
.st.running .out{opacity:1}
.st.done .box{stroke:var(--pg-t-pred);stroke-width:1.8}
.st.done .t{fill:var(--pg-t-pred)} .st.done .sub{fill:var(--pg-label)}
.st.done .cog{fill:var(--pg-t-pred)} .st.done .out{opacity:1;fill:var(--pg-t-pred)}
.st.skipped .box{stroke-dasharray:5 4} .st.skipped .out{opacity:1;fill:var(--pg-dim)}
.st.warn .box{stroke:var(--pg-gated);stroke-width:2}
.st.warn .t{fill:var(--pg-measured)} .st.warn .sub{fill:var(--pg-label)}
.st.warn .cog{fill:var(--pg-gated)} .st.warn .out{opacity:1;fill:var(--pg-measured)}
.st.refused .box{stroke:var(--pg-err);stroke-width:2.2}
.st.refused .t{fill:var(--pg-err)} .st.refused .cog{fill:var(--pg-err)}
.st.refused .out{opacity:1;fill:var(--pg-err)}
@keyframes spin{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){.st.running .cog{animation:none}.lp-svg animate{display:none}}

.ch .wire{stroke:var(--pg-rule2);stroke-width:1.4;fill:none}
.ch .pip{fill:var(--pg-accent);opacity:0;transition:opacity .25s}
.ch.on .pip{opacity:1}
.ch.on .wire{stroke:var(--pg-accent)}

.lp-read{margin-top:14px;border-left:3px solid var(--pg-rule2);padding:4px 0 4px 14px;min-height:96px}
.lp-read.bad{border-left-color:var(--pg-err)}
.lp-read.warn{border-left-color:var(--pg-gated)}
.lp-k{font:600 11px var(--vp-font-family-base);letter-spacing:.1em;text-transform:uppercase;
  color:var(--pg-label);margin:0 0 6px}
.lp-read.bad .lp-k{color:var(--pg-err)}
.lp-t{font-size:14.5px;line-height:1.6;color:var(--pg-body);margin:0 0 6px}
.lp-t.dim{color:var(--pg-label);font-size:13.5px}
.lp-t b{color:var(--pg-fg);font-family:var(--vp-font-family-mono)}
.lp-cure{font:400 13px var(--vp-font-family-mono);color:var(--pg-t-pred);margin:0 0 6px}
.lp-ck{font-size:10.5px;letter-spacing:.09em;text-transform:uppercase;font-weight:650;margin-right:7px}
</style>
