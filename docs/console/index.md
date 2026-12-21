---
title: "The console"
description: "A web console for a pgRDF database, taken apart into the things it does."
order: 0
outline: [2, 2]
---

# The console

<p class="lede">A web console for a pgRDF database, taken apart into the things it does: every named graph at a glance, a graph's classes and terms one step closer, SPARQL and the SQL it becomes, shapes laid over the data, two graphs compared, and the agents that reach the same database through MCP. Each part has a picture in a dark and a light theme, and the keys that get there.</p>

::: warning NOT RELEASED YET
Everything on these pages is built and verified against console **v0.5.0** running on **pgRDF 0.6.44**, but the v0.5.0 tag is still pending one gate. <span class="tag gated">gated — release pending</span>
:::

## Ways to read it {#paths}

**In five minutes** — What the console is, the catalog, and one graph's class map.

<p class="trail">[Two modes, one console](/console/at-a-glance#two-modes) → [Every graph as a box](/console/catalog#graphs-as-boxes) → [The class map](/console/inside-a-graph#class-map)</p>

**Explore your data** — From a graph to its classes, a class to its instances, an instance to its links.

<p class="trail">[The class map](/console/inside-a-graph#class-map) → [The two lists](/console/inside-a-graph#two-lists) → [A class's instances, page by page](/console/inside-a-graph#instances) → [A term and its links](/console/inside-a-graph#term) → [Choose which predicates to draw](/console/inside-a-graph#predicate-flags)</p>

**Ask questions** — Ready-made queries, the results deck, results drawn on the map, and going straight to an IRI.

<p class="trail">[Ready-made queries](/console/ask#quick-queries) → [The results deck](/console/ask#results) → [Results drawn on the map](/console/ask#rows-on-the-map) → [Go to any IRI, or find by name](/console/ask#go-to)</p>

**Check data against its shapes** — Read a shapes graph layer by layer, then lay it over the data as a lens. Read-only.

<p class="trail">[A shapes graph, layer by layer](/console/shapes#shacl-panel) → [The lens](/console/shapes#lens) → [What the shapes ask](/console/shapes#lens-rules)</p>

**Let agents in** — Turn MCP on and off, and see which agents connect and what they call.

<p class="trail">[The MCP panel](/console/mcp-agents#mcp-panel)</p>

**Write SPARQL, read the SQL** — The workbench: editor, generated SQL, triples browser, lifecycle actions.

<p class="trail">[A graph in the workbench](/console/workbench#browse) → [SPARQL and the SQL it becomes](/console/workbench#sparql)</p>

## All it holds {#sections}

<ul class="cards">
<li class="card"><a href="/console/at-a-glance"><span class="card-k">What is the console?</span><span class="card-t">At a glance</span><span class="card-n">1 part</span></a></li>
<li class="card"><a href="/console/catalog"><span class="card-k">What is in my database?</span><span class="card-t">The catalog</span><span class="card-n">3 parts</span></a></li>
<li class="card"><a href="/console/inside-a-graph"><span class="card-k">What does this graph hold?</span><span class="card-t">Inside a graph</span><span class="card-n">5 parts</span></a></li>
<li class="card"><a href="/console/ask"><span class="card-k">How do I query it?</span><span class="card-t">Ask</span><span class="card-n">4 parts</span></a></li>
<li class="card"><a href="/console/shapes"><span class="card-k">Does my data meet its rules?</span><span class="card-t">Shapes</span><span class="card-n">3 parts</span></a></li>
<li class="card"><a href="/console/compare"><span class="card-k">What differs between two graphs?</span><span class="card-t">Compare</span><span class="card-n">1 part</span></a></li>
<li class="card"><a href="/console/mcp-agents"><span class="card-k">Who uses my database through MCP?</span><span class="card-t">Agents</span><span class="card-n">1 part</span></a></li>
<li class="card"><a href="/console/getting-around"><span class="card-k">How do I move, and keep my place?</span><span class="card-t">Getting around</span><span class="card-n">4 parts</span></a></li>
<li class="card"><a href="/console/workbench"><span class="card-k">Where do I write SPARQL and read the SQL?</span><span class="card-t">The workbench</span><span class="card-n">2 parts</span></a></li>
<li class="card"><a href="/console/running"><span class="card-k">What is it connected to?</span><span class="card-t">Running it</span><span class="card-n">1 part</span></a></li>
</ul>

## About these pages {#about}

- The console is one Rust binary. It serves the UI, a small JSON API and an MCP endpoint, and reads pgRDF's public SQL surface only. It needs pgRDF 0.6.42 or later.
- The pictures were taken on a local database holding public vocabularies (W3C PROV, SHACL, DCAT, OWL, RDFS and others) and a small example.org demo pair of data and shapes. What they show is what the console draws for those graphs; nothing was staged by hand.
- Every picture was taken twice, in the dark theme and in the light one (key T).

<p class="meta">Console 0.5.0 · pgRDF 0.6.44 · pictures taken 2026-12-21</p>
