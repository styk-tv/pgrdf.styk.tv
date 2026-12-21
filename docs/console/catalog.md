---
title: "The catalog"
description: "What is in my database?"
order: 1
outline: [2, 2]
---

# The catalog

<p class="page-q">What is in my database?</p>

## Every graph as a box {#graphs-as-boxes}

<figure class="shot">
  <a href="/console/1-1-graphs-as-boxes.light.jpg" class="light-only" title="Full size"><img src="/console/1-1-graphs-as-boxes.light.webp" alt="Every graph as a box" width="960" height="542" loading="lazy" decoding="async"></a>
  <a href="/console/1-1-graphs-as-boxes.dark.jpg" class="dark-only" title="Full size"><img src="/console/1-1-graphs-as-boxes.dark.webp" alt="Every graph as a box" width="960" height="542" loading="lazy" decoding="async"></a>
</figure>

Each named graph is a box sized by its triples, grouped by namespace around the database. Dashed lines are owl:imports between graphs. A big namespace starts folded and opens as you zoom in. o keeps only the selection and what is near it.

<p class="keys"><span class="keys-k">Keys</span> <kbd>o</kbd> <kbd>⇧O</kbd> <kbd>0</kbd></p>

<p class="behind"><span class="behind-k">pgRDF behind it</span> <a href="/console/by-capability#inventory">Named graphs and their lifecycle</a> — <code>pgrdf.graph_inventory</code> · <code>pgrdf.graph_totals</code> · <code>pgrdf.graph_acts</code> · <code>pgrdf.graph_activity</code></p>

## A graph's card {#graph-card}

<figure class="shot">
  <a href="/console/1-2-graph-card.light.jpg" class="light-only" title="Full size"><img src="/console/1-2-graph-card.light.webp" alt="A graph's card" width="960" height="542" loading="lazy" decoding="async"></a>
  <a href="/console/1-2-graph-card.dark.jpg" class="dark-only" title="Full size"><img src="/console/1-2-graph-card.dark.webp" alt="A graph's card" width="960" height="542" loading="lazy" decoding="async"></a>
</figure>

Select a graph to see its counts, asserted and inferred, its lifecycle (imported, materialized, validated, locked), what it imports and what imports it, and its biggest classes as links straight to their instances.

<p class="keys"><span class="keys-k">Keys</span> <kbd>click</kbd> <kbd>↵</kbd></p>

<p class="behind"><span class="behind-k">pgRDF behind it</span> <a href="/console/by-capability#inventory">Named graphs and their lifecycle</a> — <code>pgrdf.graph_inventory</code> · <code>pgrdf.graph_totals</code> · <code>pgrdf.graph_acts</code> · <code>pgrdf.graph_activity</code></p>

<p class="behind"><span class="behind-k">pgRDF behind it</span> <a href="/console/by-capability#materialization">Asserted and inferred triples</a> — <code>pgrdf.graph_inventory</code> · <code>pgrdf.materialize</code></p>

## A namespace's card {#namespace-card}

<figure class="shot">
  <a href="/console/1-3-namespace-card.light.jpg" class="light-only" title="Full size"><img src="/console/1-3-namespace-card.light.webp" alt="A namespace's card" width="960" height="542" loading="lazy" decoding="async"></a>
  <a href="/console/1-3-namespace-card.dark.jpg" class="dark-only" title="Full size"><img src="/console/1-3-namespace-card.dark.webp" alt="A namespace's card" width="960" height="542" loading="lazy" decoding="async"></a>
</figure>

Select a namespace to list its graphs, biggest first. Each name selects that graph, so the list can be walked by clicking.

<p class="keys"><span class="keys-k">Keys</span> <kbd>click</kbd></p>

<p class="behind"><span class="behind-k">pgRDF behind it</span> <a href="/console/by-capability#inventory">Named graphs and their lifecycle</a> — <code>pgrdf.graph_inventory</code> · <code>pgrdf.graph_totals</code> · <code>pgrdf.graph_acts</code> · <code>pgrdf.graph_activity</code></p>

---

<p class="pager"><a href="/console/at-a-glance">← At a glance</a> · <a href="/console/">All of the console</a> · <a href="/console/inside-a-graph">Inside a graph →</a></p>
