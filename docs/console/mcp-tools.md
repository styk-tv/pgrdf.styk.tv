---
title: "Twenty-two tools"
description: "The shape of the pgRDF MCP surface: eight reads, ten writes, three that write only on request, and one that refuses to be either."
order: 13
outline: [2, 2]
---

# Twenty-two tools

<p class="page-q">What can an agent actually ask for?</p>

Twenty-two tools, every name prefixed `pgrdf_`.

All twenty-two are listed on every door. A read-only door does not hide the
writes — it **refuses them when they are called**. That is the more useful
posture: an agent discovers the constraint from a typed refusal that names it,
rather than from a tool that silently was not there.

They divide four ways, and the division is worth knowing before the names are.

<ul class="cards">
<li class="card"><a href="/console/mcp-reads"><span class="card-k">Eight</span><span class="card-t">What you can learn without touching anything</span><span class="card-n">status · graphs · profile · shapes · query · explain · export · fingerprint</span></a></li>
<li class="card"><a href="/console/mcp-writes"><span class="card-k">Ten</span><span class="card-t">What changes state, and in what order</span><span class="card-n">graph_create · import · carve · graph_op · update · derive · materialize · validate · checkpoint · admit</span></a></li>
<li class="card"><a href="/console/mcp-conditional"><span class="card-k">Four</span><span class="card-t">Tools whose write is a parameter</span><span class="card-n">backup · modules · sync — and reload, which refuses</span></a></li>
<li class="card"><a href="/console/mcp-refusals"><span class="card-k">Every call</span><span class="card-t">Two kinds of no</span><span class="card-n">who declined, and where the cure lives</span></a></li>
</ul>

## The whole surface at a glance {#table}

| | Tool | One line |
|---|---|---|
| **read** | `pgrdf_status` | the engine's identity and global stats |
| **read** | `pgrdf_graphs` | the inventory — counts, locks, materialization freshness |
| **read** | `pgrdf_profile` | a census of one graph — *not* reasoning profiles |
| **read** | `pgrdf_shapes` | what a shapes graph targets, and what it judges nothing with |
| **read** | `pgrdf_query` | SPARQL `SELECT`, `ASK`, `CONSTRUCT`, `DESCRIBE` |
| **read** | `pgrdf_explain` | the algebra and the SQL, without running it |
| **read** | `pgrdf_export` | canonical N-Triples, asserted only, self-verifying |
| **read** | `pgrdf_fingerprint` | graph identity — three digests, or a verdict between two graphs |
| **write** | `pgrdf_graph_create` | make a named graph |
| **write** | `pgrdf_import` | load RDF, optionally gated on a source digest |
| **write** | `pgrdf_carve` | [cut a subgraph out](/mechanics/watch-it-carve) |
| **write** | `pgrdf_graph_op` | copy · move · clear · drop · unlock |
| **write** | `pgrdf_update` | SPARQL `UPDATE` |
| **write** | `pgrdf_derive` | `CONSTRUCT` into an explicit destination |
| **write** | `pgrdf_materialize` | reason — `owl-rl` or `rdfs` |
| **write** | `pgrdf_validate` | [SHACL](/mechanics/watch-it-judge), and keep the verdict |
| **write** | `pgrdf_checkpoint` | freeze a validated graph |
| **write** | `pgrdf_admit` | the whole lifecycle in one call |
| **either** | `pgrdf_backup` | reads; restores only with `action=restore` |
| **either** | `pgrdf_modules` | reads; loads only with `load=true` |
| **either** | `pgrdf_sync` | reads; imports only with `import=true` |
| **neither** | `pgrdf_reload` | refuses, and tells you which build is running |

## Two things the shape is telling you {#shape}

**The read/write line is load-bearing, not cosmetic.** `pgrdf_query` refuses an
`UPDATE` string rather than accepting it, so "query changes nothing" is an
invariant a planner can hold rather than a habit it has to maintain.

**The dangerous mode is never the default.** Three tools can write, and all
three read unless the call explicitly asks otherwise. Nothing on this surface
destroys something because a parameter was omitted.

<p class="go"><a href="/console/mcp-reads">Start with the eight that change nothing →</a></p>

---

<p class="pager"><a href="/console/mcp">← The door an agent comes through</a> · <a href="/console/">All of the console</a></p>
