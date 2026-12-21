<script setup>
import { ref, computed } from 'vue'

// Digests shown are illustrative stand-ins for sha256 values; what is real is
// WHICH PAIRS MATCH. The behaviour is pgRDF's: rdfc-1.0-sha256 over a canonical
// relabelling, and a budget that raises rather than approximating.
const CASES = [
  { id:'reload', tab:'the same file, loaded twice',
    a:{ label:'graph A', lines:['_:b0 ex:worksOn ex:apollo .','_:b0 foaf:name "Alice" .'] },
    b:{ label:'graph B', lines:['_:b7 ex:worksOn ex:apollo .','_:b7 foaf:name "Alice" .'] },
    bytes:{ a:'3f9c…11ae', b:'c04d…7b32', state:'ne',
            vd:'DIFFERENT BYTES — and the graphs are the same' },
    canon:{ a:'8ab2…04f1', b:'8ab2…04f1', state:'eq',
            vd:'EQUAL — the same meaning' },
    k:'the bytes differ forever; the meaning does not',
    t:'Blank node labels are minted per parse, so the same source loads to different bytes every time. A digest over exported N-Triples therefore identifies one stored copy, not the graph. The canonical digest relabels first, and the two agree.' },
  { id:'different', tab:'a genuinely different graph',
    a:{ label:'graph A', lines:['_:b0 ex:worksOn ex:apollo .','_:b0 foaf:name "Alice" .'] },
    b:{ label:'graph C', lines:['_:b0 ex:worksOn ex:borealis .','_:b0 foaf:name "Alice" .'] },
    bytes:{ a:'3f9c…11ae', b:'9e17…aa50', state:'ne',
            vd:'DIFFERENT BYTES — which was also true of the pair above' },
    canon:{ a:'8ab2…04f1', b:'52d6…bc93', state:'ne',
            vd:'UNEQUAL — genuinely different graphs' },
    k:'different in, different out',
    t:'One object IRI changed. Both digests differ, and this is the direction a hash settles conclusively: unequal digests mean the graphs are genuinely not the same.' },
  { id:'budget', tab:'an adversarial structure',
    a:{ label:'graph D', lines:['_:a ex:p _:b .','_:b ex:p _:a .','… a highly automorphic','   blank-node structure'] },
    b:null,
    bytes:{ a:'1c88…d920', b:null, state:'ne',
            vd:'ONE COPY, ONE DIGEST — nothing has been compared' },
    canon:{ a:'REFUSED', b:null, state:'ref',
            vd:'REFUSED — past the canonicalization budget' },
    k:'the guard raises, it does not degrade',
    t:'Canonical relabelling is worst-case exponential on structures built to defeat it. Past its budget pgRDF refuses rather than returning an approximate or partial digest — the same fail-closed direction as everywhere else in the engine.' },
]

const pick = ref('reload')
const cur = computed(() => CASES.find(c => c.id === pick.value))
const mode = ref('canon')            // 'bytes' | 'canon'
const now = computed(() => cur.value[mode.value])
</script>

<template>
<div class="dg">
  <div class="dg-tabs">
    <button v-for="c in CASES" :key="c.id" type="button" class="dg-tab"
            :class="{ on: pick === c.id, bad: c.id === 'budget' }"
            :aria-pressed="pick === c.id" @click="pick = c.id">{{ c.tab }}</button>
  </div>

  <div class="dg-mode">
    <button type="button" :class="{ on: mode === 'bytes' }" @click="mode = 'bytes'">digest of the bytes</button>
    <button type="button" :class="{ on: mode === 'canon' }" @click="mode = 'canon'">pgrdf.graph_digest</button>
  </div>

  <svg class="dg-svg" viewBox="0 0 760 236" role="img"
       :aria-label="`Compared by ${mode === 'bytes' ? 'a byte digest' : 'the canonical digest'}: ${now.vd}`">
    <!-- panel A -->
    <g class="pan">
      <rect x="14" y="10" :width="cur.b ? 340 : 732" height="112" rx="10"/>
      <text class="pl" x="30" y="32">{{ cur.a.label }}</text>
      <text class="nt" v-for="(l,i) in cur.a.lines" :key="i" x="30" :y="52 + i*18">{{ l }}</text>
    </g>
    <!-- panel B -->
    <g class="pan" v-if="cur.b">
      <rect x="406" y="10" width="340" height="112" rx="10"/>
      <text class="pl" x="422" y="32">{{ cur.b.label }}</text>
      <text class="nt" v-for="(l,i) in cur.b.lines" :key="i" x="422" :y="52 + i*18">{{ l }}</text>
    </g>

    <!-- the digests -->
    <g :class="['dgst', now.state]">
      <rect x="14" y="140" :width="cur.b ? 340 : 732" height="40" rx="8"/>
      <text class="hx" :x="cur.b ? 184 : 380" y="165">{{ now.a }}</text>
      <template v-if="cur.b">
        <rect x="406" y="140" width="340" height="40" rx="8"/>
        <text class="hx" x="576" y="165">{{ now.b }}</text>
      </template>
      <text class="vd" x="380" y="208">{{ now.vd }}</text>
      <text class="al" x="380" y="228">{{ mode === 'bytes' ? 'sha256 over exported N-Triples — identifies one stored copy'
        : 'rdfc-1.0-sha256 — canonical relabelling, then canonical N-Quads, then sha256' }}</text>
    </g>
  </svg>

  <div class="dg-read" :class="{ bad: now.state === 'ref' }">
    <p class="dg-k">{{ cur.k }}</p>
    <p class="dg-t">{{ cur.t }}</p>
  </div>
</div>
</template>

<style scoped>
.dg{margin:22px 0}
.dg-tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}
.dg-tab{font:600 12.5px var(--vp-font-family-base);color:var(--pg-label);background:var(--pg-bg);
  border:1px solid var(--pg-rule2);border-radius:999px;padding:6px 14px;cursor:pointer;transition:.15s}
.dg-tab:hover{color:var(--pg-fg);border-color:var(--pg-accent)}
.dg-tab.on{background:var(--pg-wash);color:var(--pg-fg);border-color:var(--pg-accent)}
.dg-tab.bad.on{border-color:var(--pg-err);color:var(--pg-err)}
.dg-mode{display:inline-flex;border:1px solid var(--pg-rule2);border-radius:8px;overflow:hidden;margin-bottom:12px}
.dg-mode button{font:600 12px var(--vp-font-family-mono);color:var(--pg-label);background:var(--pg-bg);
  border:0;padding:6px 14px;cursor:pointer;transition:.15s}
.dg-mode button+button{border-left:1px solid var(--pg-rule2)}
.dg-mode button.on{background:var(--pg-accent);color:var(--pg-on-accent)}

.dg-svg{display:block;width:100%;height:auto}
.dg-svg text{font-family:var(--vp-font-family-mono)}
.pan rect{fill:var(--pg-bg2);stroke:var(--pg-rule2);stroke-width:1.4}
.pl{font-size:11px;font-weight:650;fill:var(--pg-label);letter-spacing:.05em;text-transform:uppercase}
.nt{font-size:11.5px;fill:var(--pg-body)}

.dgst rect{fill:var(--pg-bg2);stroke-width:2;transition:stroke .3s}
.hx{font-size:14px;font-weight:650;text-anchor:middle;transition:fill .3s}
.vd{font-size:12.5px;font-weight:650;text-anchor:middle;transition:fill .3s}
.al{font-size:10px;fill:var(--pg-dim);text-anchor:middle}
.dgst.eq rect{stroke:var(--pg-t-pred)} .dgst.eq .hx,.dgst.eq .vd{fill:var(--pg-t-pred)}
.dgst.ne rect{stroke:var(--pg-measured)} .dgst.ne .hx,.dgst.ne .vd{fill:var(--pg-measured)}
.dgst.ref rect{stroke:var(--pg-err)} .dgst.ref .hx,.dgst.ref .vd{fill:var(--pg-err)}

.dg-read{margin-top:16px;border-left:3px solid var(--pg-t-pred);padding:4px 0 4px 14px}
.dg-read.bad{border-left-color:var(--pg-err)}
.dg-k{font:600 11px var(--vp-font-family-base);letter-spacing:.1em;text-transform:uppercase;
  color:var(--pg-t-pred);margin:0 0 6px}
.dg-read.bad .dg-k{color:var(--pg-err)}
.dg-t{font-size:14.5px;line-height:1.6;color:var(--pg-body);margin:0}
</style>
