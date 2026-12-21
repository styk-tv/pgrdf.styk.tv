<script setup>
import { ref, computed } from 'vue'

// A shape that passes because nothing matched it, and what changes that.
const mat  = ref(false)   // has the reasoner run?
const name = ref(false)   // does alice carry the name the shape asks for?

const derived = computed(() => mat.value)                       // alice becomes a foaf:Person
const inScope = computed(() => derived.value)                   // the shape now has a target
const conforms = computed(() => !inScope.value || name.value)
const judged  = computed(() => inScope.value ? 1 : 0)

const report = computed(() => conforms.value
  ? `{"conforms": true,\n "results": []}`
  : `{"conforms": false,\n "results": [\n   {"focusNode":  "ex:alice",\n    "resultPath": "foaf:name",\n    "sourceConstraintComponent":\n        "sh:MinCountConstraintComponent"}]}`)

const reading = computed(() => {
  if (!inScope.value) return {
    k:'a pass that means nothing',
    t:`<code>sh:conforms</code> is <b>true</b>, and <b>no node was judged</b>. The shape targets <code>foaf:Person</code>; nothing in the graph is one yet. A validator that reports only the verdict would call this a success and move on.` }
  if (!name.value) return {
    k:'a pass turning into a direction',
    t:`One node is now in scope, and it fails. <b>Nothing about the data changed</b> — the reasoner derived that alice is a Person, which gave the shape something to judge. The failure was always there; it was unreachable.` }
  return {
    k:'a pass that was earned',
    t:`<code>sh:conforms</code> is <b>true</b> again, but this time <b>one node was judged and met the rule</b>. Same verdict as the first state, entirely different claim. The number that separates them is the count of judged nodes, not the boolean.` }
})
</script>

<template>
<div class="vpx">
  <div class="tgls">
    <button type="button" class="tgl" :aria-pressed="mat"  @click="mat = !mat">
      <span class="dot"/>pgrdf.materialize(… 'owl-rl')
    </button>
    <button type="button" class="tgl" :aria-pressed="name" @click="name = !name">
      <span class="dot"/>alice has a foaf:name
    </button>
  </div>

  <div class="vp-grid">
    <svg class="vp-svg" viewBox="0 0 560 260" role="img"
         aria-label="A shape with no target, and what happens when reasoning gives it one">
      <defs>
        <marker id="vpm" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill="var(--pg-rule2)"/>
        </marker>
      </defs>

      <rect class="nd" x="20" y="108" width="128" height="42" rx="21"/>
      <text class="tn" x="84" y="134" text-anchor="middle">ex:alice</text>

      <rect class="nd nd-c" x="214" y="24" width="140" height="40" rx="7"/>
      <text class="tn tc" x="284" y="49" text-anchor="middle">ex:Engineer</text>

      <rect class="nd nd-c" x="214" y="196" width="140" height="40" rx="7"/>
      <text class="tn tc" x="284" y="221" text-anchor="middle">foaf:Person</text>

      <rect class="nd nd-s" x="410" y="196" width="134" height="40" rx="7"/>
      <text class="tn ts" x="477" y="221" text-anchor="middle">PersonShape</text>

      <path class="e" marker-end="url(#vpm)" d="M150 120 L214 58"/>
      <text class="pl" x="150" y="80">rdf:type</text>

      <path class="e-t" d="M354 216 L410 216"/>
      <text class="pt" x="358" y="206">sh:targetClass</text>

      <path class="e-d" :class="{on:derived}" marker-end="url(#vpm)" d="M150 140 L214 206"/>
      <text class="pd" :class="{on:derived}" x="150" y="186">rdf:type</text>

      <rect class="ring" :class="{on:inScope}" x="14" y="102" width="140" height="54" rx="27"/>
      <text class="ring-t" :class="{on:inScope}" x="84" y="176" text-anchor="middle">in scope</text>
    </svg>

    <div class="vp-out">
      <p class="vp-k">pgrdf.validate(…)</p>
      <pre><code>{{ report }}</code></pre>
      <p class="vp-stat">nodes judged <b :class="{zero:!judged}">{{ judged }}</b></p>
    </div>
  </div>

  <div class="vp-read">
    <p class="vp-rk">{{ reading.k }}</p>
    <p class="vp-rt" v-html="reading.t"></p>
  </div>
</div>
</template>

<style scoped>
.vpx{margin:22px 0}
.tgls{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 14px}
.tgl{display:inline-flex;align-items:center;gap:8px;font:600 13px var(--vp-font-family-mono);
  color:var(--pg-label);background:var(--pg-bg);border:1px solid var(--pg-rule2);
  border-radius:999px;padding:7px 14px;cursor:pointer;transition:.15s}
.tgl:hover{color:var(--pg-fg);border-color:var(--pg-accent)}
.tgl[aria-pressed="true"]{color:var(--pg-fg);border-color:var(--pg-accent);background:var(--pg-wash)}
.dot{width:8px;height:8px;border-radius:50%;background:var(--pg-rule2);transition:background .2s}
.tgl[aria-pressed="true"] .dot{background:var(--pg-accent)}
.vp-grid{display:grid;gap:16px;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);align-items:start}
@media (max-width:820px){.vp-grid{grid-template-columns:1fr}}
.vp-svg{display:block;width:100%;height:auto}
.vp-svg text{font-family:var(--vp-font-family-mono);font-size:12px;fill:var(--pg-body)}
.vp-svg .nd{fill:var(--pg-card);stroke:var(--pg-rule2);stroke-width:1.5}
.vp-svg .nd-c{fill:var(--pg-t-class-bg);stroke:var(--pg-t-class)}
.vp-svg .nd-s{fill:var(--pg-t-shape-bg);stroke:var(--pg-t-shape)}
.vp-svg .tc{fill:var(--pg-t-class)} .vp-svg .ts{fill:var(--pg-t-shape)}
.vp-svg .e{stroke:var(--pg-rule2);stroke-width:1.6;fill:none}
.vp-svg .e-t{stroke:var(--pg-t-shape);stroke-width:1.4;fill:none;stroke-dasharray:3 4}
.vp-svg .e-d{stroke:var(--pg-accent);stroke-width:2;fill:none;stroke-dasharray:5 4;opacity:0;transition:opacity .45s}
.vp-svg .e-d.on{opacity:1}
.vp-svg .pl{fill:var(--pg-t-pred);font-size:11px}
.vp-svg .pt{fill:var(--pg-t-shape);font-size:11px}
.vp-svg .pd{fill:var(--pg-accent);font-size:11px;opacity:0;transition:opacity .45s}
.vp-svg .pd.on{opacity:1}
.vp-svg .ring{fill:none;stroke:var(--pg-t-shape);stroke-width:2.5;opacity:0;transition:opacity .35s}
.vp-svg .ring.on{opacity:1}
.vp-svg .ring-t{fill:var(--pg-t-shape);font-size:11px;opacity:0;transition:opacity .35s}
.vp-svg .ring-t.on{opacity:1}
.vp-k,.vp-rk{font:600 11px var(--vp-font-family-base);letter-spacing:.1em;text-transform:uppercase;
  color:var(--pg-label);margin:0 0 6px}
.vp-out pre{margin:0;background:var(--pg-wash);border:1px solid var(--pg-rule);
  border-radius:9px;padding:12px 14px;overflow-x:auto}
.vp-out code{font:400 12.5px/1.55 var(--vp-font-family-mono);color:var(--pg-body);white-space:pre}
.vp-stat{font-size:14px;color:var(--pg-label);margin:10px 0 0}
.vp-stat b{font-size:19px;color:var(--pg-fg);margin-left:6px}
.vp-stat b.zero{color:var(--pg-err)}
.vp-read{border-top:1px solid var(--pg-rule);margin-top:16px;padding-top:12px}
.vp-rt{font-size:15px;line-height:1.65;color:var(--pg-body);margin:0}
.vp-rt :deep(b){color:var(--pg-fg)}
.vp-rt :deep(code){font-family:var(--vp-font-family-mono);font-size:.92em;background:var(--pg-wash);padding:2px 5px;border-radius:4px}
</style>
