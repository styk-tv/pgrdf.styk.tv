<script setup>
// rdfs:domain reads like a constraint and is a rule that concludes. Point it
// at data that breaks the rule and it does not object — it writes down the
// consequence. Four lines in; four type assertions out; one of them untrue.
import StepFigure from './StepFigure.vue'

const PRE = `PREFIX ex:   <http://example.org/>
PREFIX foaf: <http://xmlns.com/foaf/0.1/>
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
`

const NODES = [
  { id:'alice',  t:'ex:alice',  x:40,  w:150 },
  { id:'apollo', t:'ex:apollo', x:300, w:160 },
  { id:'zenith', t:'ex:zenith', x:570, w:150 },
]
const NY = 128, NH = 40
const cx = (n) => n.x + n.w / 2

// every badge the reasoner wrote, and which rule wrote it
const BADGES = [
  { id:'alice-p',  node:'alice',  t:'foaf:Person', rule:'rdfs2 · domain', row:0, bad:false },
  { id:'apollo-j', node:'apollo', t:'ex:Project',  rule:'rdfs3 · range',  row:0, bad:false },
  { id:'apollo-p', node:'apollo', t:'foaf:Person', rule:'rdfs2 · domain', row:1, bad:true  },
  { id:'zenith-j', node:'zenith', t:'ex:Project',  rule:'rdfs3 · range',  row:0, bad:false },
]
const nodeOf = (b) => NODES.find(n => n.id === b.node)

const iri = (s) => 'http://example.org/' + s
const foaf = (s) => 'http://xmlns.com/foaf/0.1/' + s

const STEPS = [
  { file:'dr.r0.nt', show:[], edge:null, decl:true,
    lead:'Two declarations and two facts.',
    cap:'ex:worksOn is declared to run from a Person to a Project. That reads like a rule about what may be written, and it is not one.',
    q:'SELECT (COUNT(*) AS ?triples) WHERE { ?s ?p ?o }',
    expect:{ vars:['triples'], rows:[['4']] } },

  { file:'dr.r0.nt', show:[], edge:null, decl:true,
    lead:'Nobody has a type yet.',
    cap:'No rdf:type anywhere in the file. The declarations describe the predicate, not the things it joins — and as written, nothing has been classified at all.',
    q:'SELECT ?s ?c WHERE { ?s a ?c } ORDER BY ?s ?c',
    expect:{ vars:['s','c'], rows:[] } },

  { file:'dr.r0.nt', show:[], edge:'bad', decl:true,
    lead:'And here is a mistake.',
    cap:'A project works on a project. Whatever that was meant to say, it is wrong — and RDFS raises no objection, because RDFS has no mechanism for objecting. It has only a mechanism for concluding.',
    q:'ASK { ex:apollo ex:worksOn ex:zenith }',
    expect:{ ask:true } },

  { file:'dr.r1.nt', show:['alice-p','apollo-j','zenith-j'], edge:null, decl:true,
    lead:'Reason over it. Three conclusions look right.',
    cap:'Domain gives alice a Person. Range gives apollo and zenith a Project. Nothing here is surprising, and this is the part everyone expects.',
    q:'SELECT ?s WHERE { ?s a ex:Project } ORDER BY ?s',
    expect:{ vars:['s'], rows:[[iri('apollo')],[iri('zenith')]] } },

  { file:'dr.r1.nt', show:['alice-p','apollo-j','apollo-p','zenith-j'], edge:'bad',
    decl:true,
    lead:'The fourth came from the mistake.',
    cap:'apollo is the subject of a worksOn, so domain concludes apollo is a Person. The bad line was not rejected. It was read, believed, and its consequence written into the graph beside the true ones.',
    q:'SELECT ?c WHERE { ex:apollo a ?c } ORDER BY ?c',
    expect:{ vars:['c'], rows:[[iri('Project')],[foaf('Person')]] } },

  { file:'dr.r1.nt', show:['alice-p','apollo-j','apollo-p','zenith-j'], edge:null,
    decl:true, flag:true,
    lead:'Four lines in, four conclusions out.',
    cap:'And one of the two Persons is a project. Nothing in the graph marks it as different from the other three — an inferred triple carries no doubt, because the reasoner had none.',
    q:'SELECT ?s WHERE { ?s a foaf:Person } ORDER BY ?s',
    expect:{ vars:['s'], rows:[[iri('alice')],[iri('apollo')]] } },
]
</script>

<template>
<StepFigure :steps="STEPS" :prefixes="PRE" viewBox="0 0 760 300"
            out-title="ASKED OF THE FILE NAMED BELOW">
  <template #stage="{ step }">
    <!-- what was declared about the predicate itself -->
    <g v-if="step.decl" class="wc2-decl">
      <rect x="18" y="16" width="724" height="56" rx="9" class="wc2-dbg"/>
      <text x="34" y="38" style="text-anchor:start"><tspan class="wc2-dk">DECLARED ABOUT</tspan><tspan class="wc2-dp" dx="7">ex:worksOn</tspan></text>
      <text x="34" y="58" class="wc2-dt" style="text-anchor:start">rdfs:domain foaf:Person</text>
      <text x="250" y="58" class="wc2-dt" style="text-anchor:start">rdfs:range ex:Project</text>
      <text x="726" y="58" class="wc2-dn" style="text-anchor:end">reads like a constraint</text>
    </g>

    <!-- the two facts -->
    <g v-for="(e, i) in [['alice','apollo',false],['apollo','zenith',true]]" :key="i">
      <line :x1="NODES.find(n=>n.id===e[0]).x + NODES.find(n=>n.id===e[0]).w"
            :y1="NY + NH/2"
            :x2="NODES.find(n=>n.id===e[1]).x - 6" :y2="NY + NH/2"
            :class="['wc2-edge', { bad: e[2] && step.edge === 'bad' }]"
            marker-end="url(#wc2arrow)"/>
      <text :x="(NODES.find(n=>n.id===e[0]).x + NODES.find(n=>n.id===e[0]).w
                 + NODES.find(n=>n.id===e[1]).x) / 2"
            :y="NY + NH/2 - 8"
            :class="['wc2-el', { bad: e[2] && step.edge === 'bad' }]">ex:worksOn</text>
    </g>
    <defs>
      <marker id="wc2arrow" viewBox="0 0 10 10" refX="9" refY="5"
              markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0 0 L10 5 L0 10 z" class="wc2-ah"/>
      </marker>
    </defs>

    <g v-for="n in NODES" :key="n.id">
      <rect :x="n.x" :y="NY" :width="n.w" :height="NH" rx="9" class="wc2-node"/>
      <text :x="cx(n)" :y="NY + 26" class="wc2-nt">{{ n.t }}</text>
    </g>

    <!-- what the reasoner concluded, appearing under the node it is about -->
    <g v-for="b in BADGES" :key="b.id"
       :opacity="step.show.includes(b.id) ? 1 : 0" class="wc2-badge">
      <rect :x="nodeOf(b).x" :y="NY + NH + 16 + b.row * 34"
            :width="nodeOf(b).w" height="26" rx="7"
            :class="['wc2-bbg', { bad: b.bad && step.flag }]"/>
      <text :x="cx(nodeOf(b))" :y="NY + NH + 34 + b.row * 34"
            :class="['wc2-bt', { bad: b.bad && step.flag }]">a {{ b.t }}</text>
      <text :x="cx(nodeOf(b))" :y="NY + NH + 54 + b.row * 34"
            v-if="b.row === 1 || b.node !== 'apollo'"
            class="wc2-br">{{ b.rule }}</text>
    </g>
  </template>
</StepFigure>
</template>

<style scoped>
:deep(.wc2-dbg){fill:var(--pg-card);stroke:var(--pg-rule2);stroke-width:1}
:deep(.wc2-dk){font:650 9.5px var(--vp-font-family-base);letter-spacing:.1em;
  text-transform:uppercase;fill:var(--pg-dim)}
/* the predicate keeps its own casing — uppercasing it here turned worksOn
   into WORKSON, which is the misspelling the sister page is about. */
:deep(.wc2-dp){font:600 11px var(--vp-font-family-mono);fill:var(--pg-t-pred);
  text-transform:none;letter-spacing:0}
:deep(.wc2-dt){font:600 12.5px var(--vp-font-family-mono);fill:var(--pg-t-pred)}
:deep(.wc2-dn){font:400 11px var(--vp-font-family-base);fill:var(--pg-dim);font-style:italic}

:deep(.wc2-node){fill:var(--pg-card);stroke:var(--pg-rule2);stroke-width:1.2}
:deep(.wc2-nt){font:600 13px var(--vp-font-family-mono);fill:var(--pg-fg)}
:deep(.wc2-edge){stroke:var(--pg-label);stroke-width:1.4;transition:stroke .3s}
:deep(.wc2-edge.bad){stroke:var(--pg-err);stroke-width:2.2}
:deep(.wc2-ah){fill:var(--pg-label)}
:deep(.wc2-el){font:400 11px var(--vp-font-family-mono);fill:var(--pg-label);transition:fill .3s}
:deep(.wc2-el.bad){fill:var(--pg-err);font-weight:600}

:deep(.wc2-badge){transition:opacity .35s}
:deep(.wc2-bbg){fill:var(--pg-t-class-bg);stroke:var(--pg-t-class);stroke-width:1;
  transition:fill .3s,stroke .3s}
:deep(.wc2-bbg.bad){fill:rgba(177,58,58,.1);stroke:var(--pg-err);stroke-width:1.8}
:deep(.wc2-bt){font:600 11.5px var(--vp-font-family-mono);fill:var(--pg-t-class);
  transition:fill .3s}
:deep(.wc2-bt.bad){fill:var(--pg-err)}
:deep(.wc2-br){font:400 9.5px var(--vp-font-family-mono);fill:var(--pg-dim)}
</style>
