<script setup>
import { ref, computed } from 'vue'

const reason  = ref(false)   // has the reasoner run?
const clash   = ref(false)   // is bob also declared a foaf:Document?

const derived = computed(() => reason.value
  ? ['ex:bob  rdf:type  ex:Employee', 'ex:apollo  rdf:type  ex:Project']
  : [])

const types = computed(() => {
  const t = []
  if (clash.value) t.push('foaf:Document')
  if (reason.value) t.push('ex:Employee')
  return t
})

const reading = computed(() => {
  if (!reason.value && !clash.value) return { k:'nothing is wrong, and nothing is known', t:
    `You asserted one fact about two nodes that have no type at all. A schema language would already be complaining. RDFS is not complaining, because <b>it has not been asked to check anything</b> — it has been told what <code>ex:worksOn</code> means.` }
  if (reason.value && !clash.value) return { k:'it did not check. it stated.', t:
    `<code>rdfs:domain</code> and <code>rdfs:range</code> produced two new facts. <b>bob was never required to be an Employee — he has been made one</b>, because that is what using the property means. This is the single most common misreading in the field: domain and range look like type constraints and are nothing of the kind.` }
  if (!reason.value && clash.value) return { k:'two unrelated declarations', t:
    `bob is a <code>foaf:Document</code>, and bob works on apollo. Nothing has been combined yet.` }
  return { k:'both true, and no complaint', t:
    `bob is now a <code>foaf:Document</code> <b>and</b> an <code>ex:Employee</code>. Nothing objects. RDFS has no vocabulary for saying those cannot both hold — only an explicit <code>owl:disjointWith</code> could, and nobody wrote one. <b>The silence is not agreement. It is the absence of a rule.</b>` }
})
</script>

<template>
<div class="drx">
  <div class="tgls">
    <button type="button" class="tgl" :aria-pressed="reason" @click="reason = !reason"><span class="dot"/>run the reasoner</button>
    <button type="button" class="tgl" :aria-pressed="clash"  @click="clash = !clash"><span class="dot"/>bob is also a foaf:Document</button>
  </div>

  <div class="dr-grid">
    <div>
      <p class="dr-k">the ontology says</p>
      <pre class="dr-src"><code>ex:worksOn  rdfs:domain  ex:Employee .
ex:worksOn  rdfs:range   ex:Project .</code></pre>

      <p class="dr-k">the data says</p>
      <pre class="dr-src"><code>ex:bob  ex:worksOn  ex:apollo .<span v-if="clash">
ex:bob  rdf:type    foaf:Document .</span></code></pre>

      <svg class="dr-svg" viewBox="0 0 520 150" role="img"
           aria-label="bob works on apollo; reasoning gives each of them a type">
        <defs>
          <marker id="drm" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill="var(--pg-rule2)"/>
          </marker>
        </defs>
        <path class="e" marker-end="url(#drm)" d="M128 46 L300 46"/>
        <text class="pl" x="178" y="36">ex:worksOn</text>
        <rect class="nd" x="14" y="26" width="114" height="40" rx="20"/>
        <text class="tn" x="71" y="51" text-anchor="middle">ex:bob</text>
        <rect class="nd" x="300" y="26" width="124" height="40" rx="20"/>
        <text class="tn" x="362" y="51" text-anchor="middle">ex:apollo</text>

        <path class="e-d" :class="{on:reason}" marker-end="url(#drm)" d="M71 70 L71 104"/>
        <rect class="nd nd-c" :class="{on:reason}" x="10" y="106" width="124" height="36" rx="7"/>
        <text class="tn tc" :class="{on:reason}" x="72" y="130" text-anchor="middle">ex:Employee</text>

        <path class="e-d" :class="{on:reason}" marker-end="url(#drm)" d="M362 70 L362 104"/>
        <rect class="nd nd-c" :class="{on:reason}" x="305" y="106" width="114" height="36" rx="7"/>
        <text class="tn tc" :class="{on:reason}" x="362" y="130" text-anchor="middle">ex:Project</text>

        <g :class="{on:clash}" class="fade">
          <path class="e-x" marker-end="url(#drm)" d="M50 26 L50 0"/>
          <rect class="nd nd-x" x="128" y="88" width="128" height="34" rx="7" transform="translate(-14,-88)"/>
          <text class="tn tx" x="178" y="22" text-anchor="middle">foaf:Document</text>
        </g>
      </svg>
    </div>

    <div>
      <p class="dr-k">what a schema would do</p>
      <p class="dr-no">reject the row: <code>ex:bob</code> is not an <code>ex:Employee</code></p>

      <p class="dr-k">what RDFS actually did</p>
      <ul v-if="derived.length" class="dr-out">
        <li v-for="t in derived" :key="t">{{ t }}</li>
      </ul>
      <p v-else class="dr-empty">nothing yet — the reasoner has not run</p>

      <p class="dr-k">ex:bob is now</p>
      <p class="dr-types">
        <span v-if="!types.length" class="dr-empty">untyped</span>
        <span v-for="t in types" :key="t" class="chip" :class="{derived: t==='ex:Employee'}">{{ t }}</span>
      </p>
      <p class="dr-note" v-if="types.length > 1">both at once · no error raised</p>
    </div>
  </div>

  <div class="dr-read">
    <p class="dr-rk">{{ reading.k }}</p>
    <p class="dr-rt" v-html="reading.t"></p>
  </div>
</div>
</template>

<style scoped>
.drx{margin:22px 0}
.tgls{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 14px}
.tgl{display:inline-flex;align-items:center;gap:8px;font:600 13px var(--vp-font-family-mono);
  color:var(--pg-label);background:var(--pg-bg);border:1px solid var(--pg-rule2);
  border-radius:999px;padding:7px 14px;cursor:pointer;transition:.15s}
.tgl:hover{color:var(--pg-fg);border-color:var(--pg-accent)}
.tgl[aria-pressed="true"]{color:var(--pg-fg);border-color:var(--pg-accent);background:var(--pg-wash)}
.dot{width:8px;height:8px;border-radius:50%;background:var(--pg-rule2);transition:background .2s}
.tgl[aria-pressed="true"] .dot{background:var(--pg-accent)}
.dr-grid{display:grid;gap:18px;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);align-items:start}
@media (max-width:820px){.dr-grid{grid-template-columns:1fr}}
.dr-k{font:600 11px var(--vp-font-family-base);letter-spacing:.1em;text-transform:uppercase;
  color:var(--pg-label);margin:0 0 6px}
.dr-grid > div > .dr-k:not(:first-child){margin-top:16px}
.dr-src{margin:0;background:var(--pg-wash);border:1px solid var(--pg-rule);border-radius:9px;
  padding:11px 13px;overflow-x:auto}
.dr-src code{font:400 12.5px/1.6 var(--vp-font-family-mono);color:var(--pg-body);white-space:pre}
.dr-svg{display:block;width:100%;height:auto;margin-top:16px}
.dr-svg text{font-family:var(--vp-font-family-mono);font-size:12px;fill:var(--pg-body)}
.dr-svg .nd{fill:var(--pg-card);stroke:var(--pg-rule2);stroke-width:1.5}
.dr-svg .nd-c{fill:var(--pg-t-class-bg);stroke:var(--pg-t-class);opacity:.25;transition:opacity .4s}
.dr-svg .nd-c.on{opacity:1}
.dr-svg .nd-x{fill:var(--pg-t-graph-bg);stroke:var(--pg-t-graph)}
.dr-svg .tc{fill:var(--pg-t-class);opacity:.25;transition:opacity .4s}
.dr-svg .tc.on{opacity:1}
.dr-svg .tx{fill:var(--pg-t-graph)}
.dr-svg .e{stroke:var(--pg-rule2);stroke-width:1.6;fill:none}
.dr-svg .e-x{stroke:var(--pg-t-graph);stroke-width:1.6;fill:none}
.dr-svg .e-d{stroke:var(--pg-accent);stroke-width:2;fill:none;stroke-dasharray:5 4;opacity:0;transition:opacity .4s}
.dr-svg .e-d.on{opacity:1}
.dr-svg .pl{fill:var(--pg-t-pred);font-size:11px}
.dr-svg .fade{opacity:0;transition:opacity .4s}
.dr-svg .fade.on{opacity:1}
.dr-no{font:400 13px/1.5 var(--vp-font-family-mono);color:var(--pg-err);margin:0;
  border-left:2px solid var(--pg-err);padding-left:11px}
.dr-out{list-style:none;padding:0;margin:0}
.dr-out li{font:400 12.5px/1.5 var(--vp-font-family-mono);color:var(--pg-body);background:var(--pg-bg);
  border:1px solid var(--pg-rule);border-left:3px solid var(--pg-accent);border-radius:7px;
  padding:7px 10px;margin:0 0 6px}
.dr-empty{color:var(--pg-dim);font-size:13.5px;margin:0}
.dr-types{margin:0;display:flex;gap:6px;flex-wrap:wrap}
.chip{font:600 12px var(--vp-font-family-mono);border-radius:6px;padding:4px 9px;
  background:var(--pg-t-graph-bg);color:var(--pg-t-graph);border:1px solid var(--pg-t-graph)}
.chip.derived{background:var(--pg-t-class-bg);color:var(--pg-t-class);border-color:var(--pg-t-class)}
.dr-note{font-size:12.5px;color:var(--pg-dim);margin:7px 0 0}
.dr-read{border-top:1px solid var(--pg-rule);margin-top:18px;padding-top:12px}
.dr-rk{font:600 11px var(--vp-font-family-base);letter-spacing:.1em;text-transform:uppercase;
  color:var(--pg-label);margin:0 0 6px}
.dr-rt{font-size:15px;line-height:1.65;color:var(--pg-body);margin:0}
.dr-rt :deep(b){color:var(--pg-fg)}
.dr-rt :deep(code){font-family:var(--vp-font-family-mono);font-size:.92em;
  background:var(--pg-wash);padding:2px 5px;border-radius:4px}
</style>
