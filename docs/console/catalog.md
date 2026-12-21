---
title: "The catalog"
description: "What is in my database?"
order: 1
outline: [2, 2]
---

# The catalog

<p class="page-q">What is in my database?</p>

::: info WHAT pgRDF DOES UNDERNEATH
The catalog reads pgRDF's **graph inventory** — asserted and inferred graphs, lifecycle state and locks — together with the `owl:imports` declared between graphs, and a per-graph class summary read over SPARQL.
:::

## Every graph as a box {#graphs-as-boxes}

<figure class="shot">
  <img class="light-only" src="/console/1-1-graphs-as-boxes.light.jpg" alt="Every graph as a box" width="1152" height="650" loading="lazy" decoding="async">
  <img class="dark-only"  src="/console/1-1-graphs-as-boxes.dark.jpg"  alt="Every graph as a box" width="1152" height="650" loading="lazy" decoding="async">
</figure>

Each named graph is a box sized by its triples, grouped by namespace around the database. Dashed lines are owl:imports between graphs. A big namespace starts folded and opens as you zoom in. o keeps only the selection and what is near it.

<p class="keys"><span class="keys-k">Keys</span> <kbd>o</kbd> <kbd>⇧O</kbd> <kbd>0</kbd></p>

## A graph's card {#graph-card}

<figure class="shot">
  <img class="light-only" src="/console/1-2-graph-card.light.jpg" alt="A graph's card" width="1152" height="650" loading="lazy" decoding="async">
  <img class="dark-only"  src="/console/1-2-graph-card.dark.jpg"  alt="A graph's card" width="1152" height="650" loading="lazy" decoding="async">
</figure>

Select a graph to see its counts, asserted and inferred, its lifecycle (imported, materialized, validated, locked), what it imports and what imports it, and its biggest classes as links straight to their instances.

<p class="keys"><span class="keys-k">Keys</span> <kbd>click</kbd> <kbd>↵</kbd></p>

## A namespace's card {#namespace-card}

<figure class="shot">
  <img class="light-only" src="/console/1-3-namespace-card.light.jpg" alt="A namespace's card" width="1152" height="650" loading="lazy" decoding="async">
  <img class="dark-only"  src="/console/1-3-namespace-card.dark.jpg"  alt="A namespace's card" width="1152" height="650" loading="lazy" decoding="async">
</figure>

Select a namespace to list its graphs, biggest first. Each name selects that graph, so the list can be walked by clicking.

<p class="keys"><span class="keys-k">Keys</span> <kbd>click</kbd></p>

---

<p class="pager">[← At a glance](/console/at-a-glance) · [All of the console](/console/) · [Inside a graph →](/console/inside-a-graph)</p>
