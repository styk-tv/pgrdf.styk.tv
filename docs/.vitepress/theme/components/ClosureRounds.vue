<script setup>
import { ref, computed } from 'vue'

// Measured by applying the rules round by round over /graphs/people.asserted.nt.
// The result reproduces /graphs/people.inferred.nt exactly: 124 triples, no difference either way.
const ROUNDS = [
  { n:0, add:0,  total:78,  rules:[],
    k:'as written',
    t:'Seventy-eight triples, exactly as the file states them. Nothing has been derived, and four of these are the axioms that make the rest of this page happen.' },
  { n:1, add:36, total:114,
    rules:[ {r:'prp-inv',  c:14, w:'every ex:worksOn got its ex:staffedBy'},
            {r:'rdfs9',    c:10, w:'every Engineer, Designer, Manager and Researcher became a foaf:Person'},
            {r:'prp-symp', c:8,  w:'every ex:knows got its reverse'},
            {r:'rdfs11',   c:4,  w:'the four job classes became subclasses of foaf:Agent'} ],
    k:'one pass over the whole graph',
    t:'Thirty-six new triples from four rules. Three of them touch the data; the fourth, rdfs11, touches only the schema — and that one is why there is a round 2.' },
  { n:2, add:10, total:124,
    rules:[ {r:'rdfs9', c:10, w:'every person became a foaf:Agent'} ],
    k:'reasoning feeding on its own output',
    t:'One rule, ten triples, and not one of them could have fired in round 1 — because the axiom they need did not exist until round 1 wrote it down.' },
  { n:3, add:0,  total:124, rules:[],
    k:'the round that proves it',
    t:'A full pass over all 124 triples. Every rule fired against everything and produced nothing new. That is what a fixpoint is: not a count anybody chose, but the point where asking again stops changing the answer.' },
]

const ASSERTED = 78
const MAX = 124
const at = ref(0)
const cur = computed(() => ROUNDS[at.value])
const H = 130, BASE = 172
const px = (n) => Math.round(n * H / MAX)
const X  = [60, 230, 400, 570], W = 130
const next  = () => { if (at.value < ROUNDS.length - 1) at.value++ }
const reset = () => { at.value = 0 }
const shown = (i) => i <= at.value
</script>

<template>
<div class="cr">
  <div class="cr-bar">
    <span class="cr-step">round <b>{{ at }}</b> of 3</span>
    <button type="button" class="cr-go" :disabled="at === 3" @click="next">
      {{ at === 3 ? 'fixpoint reached' : 'one more round' }}
    </button>
    <button type="button" class="cr-rs" @click="reset">start over</button>
  </div>

  <svg class="cr-svg" viewBox="0 0 760 210" role="img"
       aria-label="Triple count after each round of reasoning: 78 as written, 114, then 124, and a fourth round that adds nothing.">
    <!-- the fixpoint line, drawn from the start so the ceiling is visible before you reach it -->
    <line class="fx" x1="46" :y1="BASE - px(MAX)" x2="730" :y2="BASE - px(MAX)"/>
    <text class="fxl" x="736" :y="BASE - px(MAX) + 4">124</text>
    <line class="ax" x1="46" :y1="BASE" x2="730" :y2="BASE"/>
    <text class="fxl" x="736" :y="BASE + 4">0</text>

    <g v-for="(r,i) in ROUNDS" :key="r.n" :class="['col', { live: shown(i), now: i === at }]">
      <!-- asserted, never changes -->
      <rect class="asserted" :x="X[i]" :y="BASE - px(ASSERTED)" :width="W" :height="px(ASSERTED)"/>
      <!-- derived so far -->
      <rect class="derived" :x="X[i]" :y="BASE - px(r.total)" :width="W"
            :height="px(r.total) - px(ASSERTED)"/>
      <text class="tot" :x="X[i] + W/2" :y="BASE - px(r.total) - 26">{{ r.total }}</text>
      <text class="add" :x="X[i] + W/2" :y="BASE - px(r.total) - 10">{{ r.n === 0 ? 'as written' : (r.add ? '+' + r.add : 'nothing new') }}</text>
      <text class="rn" :x="X[i] + W/2" :y="BASE + 20">round {{ r.n }}</text>
    </g>

    <rect class="sw sw-a" x="46" y="190" width="11" height="11" rx="2"/>
    <text class="key" x="63" y="199">asserted, 78, unchanged in every round</text>
    <rect class="sw sw-d" x="326" y="190" width="11" height="11" rx="2"/>
    <text class="key" x="343" y="199">derived</text>
  </svg>

  <div class="cr-read" :class="{ fix: at === 3 }">
    <p class="cr-k">{{ cur.k }}</p>
    <p class="cr-t">{{ cur.t }}</p>
    <ul v-if="cur.rules.length" class="cr-rules">
      <li v-for="r in cur.rules" :key="r.r"><code>{{ r.r }}</code><b>×{{ r.c }}</b><span>{{ r.w }}</span></li>
    </ul>
    <div v-if="at === 2" class="cr-chain">
      <p><span class="cr-ck">round 1, rdfs11</span> <code>ex:Engineer ⊑ foaf:Person</code> and <code>foaf:Person ⊑ foaf:Agent</code> ⟹ <code>ex:Engineer ⊑ foaf:Agent</code></p>
      <p><span class="cr-ck">round 2, rdfs9</span> <code>ex:alice a ex:Engineer</code> and <code>ex:Engineer ⊑ foaf:Agent</code> ⟹ <code>ex:alice a foaf:Agent</code></p>
    </div>
  </div>
</div>
</template>

<style scoped>
.cr{margin:22px 0}
.cr-bar{display:flex;gap:10px;align-items:center;margin-bottom:12px}
.cr-step{font:400 12.5px var(--vp-font-family-mono);color:var(--pg-label)}
.cr-step b{color:var(--pg-fg)}
.cr-go{margin-left:auto;font:600 13px var(--vp-font-family-base);background:var(--pg-accent);
  color:var(--pg-on-accent);border:0;border-radius:999px;padding:7px 20px;cursor:pointer}
.cr-go:disabled{background:var(--pg-bg2);color:var(--pg-dim);cursor:default}
.cr-rs{font:600 12.5px var(--vp-font-family-base);color:var(--pg-label);background:none;
  border:1px solid var(--pg-rule2);border-radius:999px;padding:6px 14px;cursor:pointer}
.cr-rs:hover{color:var(--pg-fg);border-color:var(--pg-accent)}

.cr-svg{display:block;width:100%;height:auto}
.cr-svg text{font-family:var(--vp-font-family-mono);text-anchor:middle}
.ax{stroke:var(--pg-rule2);stroke-width:1.4}
.fx{stroke:var(--pg-rule2);stroke-width:1;stroke-dasharray:4 5}
.cr-svg .fxl{font-size:10px;fill:var(--pg-dim);text-anchor:start}
.cr-svg .key{text-anchor:start}
.sw-a{fill:var(--pg-rule2);opacity:.62}
.sw-d{fill:var(--pg-accent);opacity:.9}
.key{font-size:10.5px;fill:var(--pg-dim)}

.col rect{transition:opacity .35s,fill .35s}
.col .asserted{fill:var(--pg-rule2);opacity:.28}
.col .derived{fill:var(--pg-accent);opacity:.12}
.col .tot,.col .add,.col .rn{fill:var(--pg-dim);transition:fill .35s}
.col .tot{font-size:15px;font-weight:650}
.col .add{font-size:10.5px}
.col .rn{font-size:10.5px}
.col:not(.live) .tot,.col:not(.live) .add{opacity:0}

.col.live .asserted{opacity:.62}
.col.live .derived{opacity:.55}
.col.live .tot{fill:var(--pg-fg)}
.col.live .add{fill:var(--pg-label)}
.col.live .rn{fill:var(--pg-label)}
.col.now .derived{opacity:.95}
.col.now .tot{fill:var(--pg-accent)}
.col.now .add{fill:var(--pg-accent);font-weight:650}

.cr-read{margin-top:14px;border-left:3px solid var(--pg-accent);padding:4px 0 4px 14px;min-height:112px}
.cr-read.fix{border-left-color:var(--pg-t-pred)}
.cr-k{font:600 11px var(--vp-font-family-base);letter-spacing:.1em;text-transform:uppercase;
  color:var(--pg-accent);margin:0 0 6px}
.cr-read.fix .cr-k{color:var(--pg-t-pred)}
.cr-t{font-size:14.5px;line-height:1.6;color:var(--pg-body);margin:0 0 9px}
.cr-rules{list-style:none;padding:0;margin:0}
.cr-rules li{display:flex;gap:10px;align-items:baseline;font-size:13.5px;margin-bottom:4px;flex-wrap:wrap}
.cr-rules code{font-size:12.5px;color:var(--pg-t-pred);min-width:72px}
.cr-rules b{font-family:var(--vp-font-family-mono);font-size:12.5px;color:var(--pg-accent);min-width:34px}
.cr-rules span{color:var(--pg-label)}
.cr-chain{margin-top:10px;padding-top:9px;border-top:1px solid var(--pg-rule2)}
.cr-chain p{margin:0 0 5px;font-size:13px;line-height:1.7;color:var(--pg-body)}
.cr-chain code{font-size:12px;background:var(--pg-bg2);padding:1px 5px;border-radius:3px}
.cr-ck{font-size:10px;letter-spacing:.08em;text-transform:uppercase;font-weight:650;
  color:var(--pg-label);margin-right:8px}
</style>
