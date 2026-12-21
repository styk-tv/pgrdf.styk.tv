---
title: "By pgRDF capability"
description: "Which engine capability sits behind each part of the console, and which engine functions it calls."
order: 11
outline: [2, 2]
---

# By pgRDF capability

<p class="lede">The console is a view onto a database, not a product with its own ideas. Every screen in it resolves to a capability pgRDF already has — so this page reads the catalog the other way round: capability first, then the parts of the interface that show it, then the functions underneath.</p>

## Named graphs and their lifecycle {#inventory}

Every named graph with its asserted and inferred counts, how it was built (import, materialize, validate, lock), its imports, and what has been done to it and when.

<p class="eng"><code>pgrdf.graph_inventory</code> · <code>pgrdf.graph_totals</code> · <code>pgrdf.graph_acts</code> · <code>pgrdf.graph_activity</code></p>

<p class="trail">Seen in: <a href="/console/catalog#graphs-as-boxes">Every graph as a box</a> · <a href="/console/catalog#graph-card">A graph's card</a> · <a href="/console/catalog#namespace-card">A namespace's card</a> · <a href="/console/workbench#browse">A graph in the workbench</a></p>

## SPARQL, translated to SQL {#sparql}

Every level past the catalog is a SPARQL read that pgRDF turns into one SQL statement over its own tables. The workbench shows that SQL beside the query.

<p class="eng"><code>pgrdf.sparql</code> · <code>pgrdf.sparql_sql</code> · <code>pgrdf.sparql_parse</code></p>

<p class="trail">Seen in: <a href="/console/inside-a-graph#class-map">The class map</a> · <a href="/console/inside-a-graph#two-lists">The two lists</a> · <a href="/console/inside-a-graph#instances">A class's instances, page by page</a> · <a href="/console/inside-a-graph#term">A term and its links</a> · <a href="/console/inside-a-graph#predicate-flags">Choose which predicates to draw</a> · <a href="/console/ask#quick-queries">Ready-made queries</a> · <a href="/console/ask#results">The results deck</a> · <a href="/console/ask#rows-on-the-map">Results drawn on the map</a> · <a href="/console/ask#go-to">Go to any IRI, or find by name</a> · <a href="/console/workbench#sparql">SPARQL and the SQL it becomes</a></p>

## Asserted and inferred triples {#materialization}

pgRDF keeps what was loaded apart from what reasoning added. The catalog and the workbench show both counts and when a graph was last materialized.

<p class="eng"><code>pgrdf.graph_inventory</code> · <code>pgrdf.materialize</code></p>

<p class="trail">Seen in: <a href="/console/catalog#graph-card">A graph's card</a> · <a href="/console/workbench#browse">A graph in the workbench</a></p>

## SHACL shapes {#shacl}

Shapes graphs read as data: their targets and constraints, which SHACL features the engine supports, and the verdicts recorded against them. The lens lays them over the data without validating or writing anything.

<p class="eng"><code>pgrdf.shacl_capability</code> · <code>pgrdf.graph_acts</code> · <code>pgrdf.sparql</code></p>

<p class="trail">Seen in: <a href="/console/shapes#shacl-panel">A shapes graph, layer by layer</a> · <a href="/console/shapes#lens">The lens</a> · <a href="/console/shapes#lens-rules">What the shapes ask</a></p>

## Graph diff {#diff}

Two graphs compared by the engine: a summary per predicate and per class, then the rows only one side holds.

<p class="eng"><code>pgrdf.graph_diff_summary</code> · <code>pgrdf.graph_diff</code></p>

<p class="trail">Seen in: <a href="/console/compare#diff">Two graphs side by side</a></p>

## pgRDF's tools over MCP {#mcp}

The same reads and writes, served to agents as 22 MCP tools (read-only unless a tool says it writes), with each call counted per agent.

<p class="eng"><code>MCP: pgrdf_status, pgrdf_graphs, pgrdf_query, pgrdf_shapes, pgrdf_explain …</code></p>

<p class="trail">Seen in: <a href="/console/mcp-agents#mcp-panel">The MCP panel</a></p>

## The surface and its version {#door}

What the engine is, which version and build, what the connected role may do, and the totals of the database.

<p class="eng"><code>pgrdf.version</code> · <code>pgrdf.build_id</code> · <code>pgrdf.surface</code> · <code>pgrdf.stats</code></p>

<p class="trail">Seen in: <a href="/console/running#door">The door panel</a></p>

---

<p class="pager"><a href="/console/">All of the console</a></p>
