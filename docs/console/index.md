---
title: "The console"
description: "A web console for a pgRDF database, taken apart into the things it does."
order: 0
outline: [2, 2]
---

# The console

<p class="lede">A web console for a pgRDF database, taken apart into the things it does: every named graph at a glance, a graph's classes and terms one step closer, SPARQL and the SQL it becomes, shapes laid over the data, two graphs compared, and the agents that reach the same database through MCP. Each part has a picture in a dark and a light theme, and the keys that get there.</p>

::: info WHAT THESE PAGES WERE BUILT AGAINST
Console **v0.5.0** on **pgRDF 0.6.44**, and v0.5.0 is now tagged. From here the console ships patch releases — v0.5.1, v0.5.2 — so a panel may gain detail these pages do not yet show. Where that happens the page says so rather than being quietly amended. <span class="tag shipped">console v0.5.0</span>
:::

## Ways to read it {#paths}

**In five minutes** — What the console is, the catalog, and one graph's class map.

<p class="trail"><a href="/console/at-a-glance#two-modes">Two modes, one console</a> → <a href="/console/catalog#graphs-as-boxes">Every graph as a box</a> → <a href="/console/inside-a-graph#class-map">The class map</a></p>

**Explore your data** — From a graph to its classes, a class to its instances, an instance to its links.

<p class="trail"><a href="/console/inside-a-graph#class-map">The class map</a> → <a href="/console/inside-a-graph#two-lists">The two lists</a> → <a href="/console/inside-a-graph#instances">A class's instances, page by page</a> → <a href="/console/inside-a-graph#term">A term and its links</a> → <a href="/console/inside-a-graph#predicate-flags">Choose which predicates to draw</a></p>

**Ask questions** — Ready-made queries, the results deck, results drawn on the map, and going straight to an IRI.

<p class="trail"><a href="/console/ask#quick-queries">Ready-made queries</a> → <a href="/console/ask#results">The results deck</a> → <a href="/console/ask#rows-on-the-map">Results drawn on the map</a> → <a href="/console/ask#go-to">Go to any IRI, or find by name</a></p>

**Check data against its shapes** — Read a shapes graph layer by layer, then lay it over the data as a lens. Read-only.

<p class="trail"><a href="/console/shapes#shacl-panel">A shapes graph, layer by layer</a> → <a href="/console/shapes#lens">The lens</a> → <a href="/console/shapes#lens-rules">What the shapes ask</a></p>

**Let agents in** — Turn MCP on and off, and see which agents connect and what they call.

<p class="trail"><a href="/console/mcp-agents#mcp-panel">The MCP panel</a></p>

**Write SPARQL, read the SQL** — The workbench: editor, generated SQL, triples browser, lifecycle actions.

<p class="trail"><a href="/console/workbench#browse">A graph in the workbench</a> → <a href="/console/workbench#sparql">SPARQL and the SQL it becomes</a></p>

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

## How it is built to be read {#built}

Two decisions run through the whole interface and are easier to see once named.

<ul class="cards">
<li class="card"><a href="/console/where-numbers-come-from"><span class="card-k">The screen says 59 classes — says who?</span><span class="card-t">Where each number comes from</span><span class="card-n">seven levels, four sources, different freshness</span></a></li>
<li class="card"><a href="/console/a-view-you-can-cite"><span class="card-k">Can I show this to someone?</span><span class="card-t">A view you can cite</span><span class="card-n">places, flags, and one call path</span></a></li>
</ul>

## The other way round {#capability}

Every screen resolves to something the engine already does. [**By pgRDF capability**](/console/by-capability) lists the seven capabilities behind the interface and the functions each one calls.

## For agents {#agents}

The console is not the only way in. The same binary serves an MCP endpoint, and an agent calling it goes down the same call path the interface does — [**the door an agent comes through**](/console/mcp) covers the transport and who is allowed in, [**twenty-two tools**](/console/mcp-tools) covers what can be asked for — [**one list, two doors**](/console/one-list-two-doors) shows both callers in a single call list, then one page each for [the eight that change nothing](/console/mcp-reads), [the ten that do](/console/mcp-writes), [the four that are neither](/console/mcp-conditional), and [the two kinds of refusal](/console/mcp-refusals) every call can come back with.

## And one that argues with it {#review}

These pages describe what the console does. [A design review](/review/) assesses it — what the interface gets unusually right, and [six findings](/review/where-it-asks-a-lot) confirmed with its authors rather than guessed at.

## About these pages {#about}

- The console is one Rust binary. It serves the UI, a small JSON API and an MCP endpoint, and reads pgRDF's public SQL surface only. It needs pgRDF 0.6.42 or later.
- The pictures were taken on a local database holding public vocabularies (W3C PROV, SHACL, DCAT, OWL, RDFS and others) and a small example.org demo pair of data and shapes. What they show is what the console draws for those graphs; nothing was staged by hand.
- Every picture was taken twice, in the dark theme and in the light one (key T).

<p class="meta">Console 0.5.0 · pgRDF 0.6.44 · pictures taken 2026-12-21 · 25 parts · shown at 960 px, click any picture for full size</p>
