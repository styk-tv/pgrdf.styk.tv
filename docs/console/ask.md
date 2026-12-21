---
title: "Ask"
description: "How do I query it?"
order: 3
outline: [2, 2]
---

# Ask

<p class="page-q">How do I query it?</p>

::: info WHAT pgRDF DOES UNDERNEATH
The query box runs **SPARQL SELECT, ASK, CONSTRUCT and DESCRIBE** against the graph in focus, through the same surface any other caller uses.
:::

## Ready-made queries {#quick-queries}

<figure class="shot">
  <img class="light-only" src="/console/3-1-quick-queries.light.jpg" alt="Ready-made queries" width="1152" height="650" loading="lazy" decoding="async">
  <img class="dark-only"  src="/console/3-1-quick-queries.dark.jpg"  alt="Ready-made queries" width="1152" height="650" loading="lazy" decoding="async">
</figure>

With a graph in focus, the top bar and the queries panel offer ready-made queries for it: browse triples, classes by instances, predicates by use and more. Keys 1 to 9 run them; heavy ones warn first.

<p class="keys"><span class="keys-k">Keys</span> <kbd>1–9</kbd></p>

## The results deck {#results}

<figure class="shot">
  <img class="light-only" src="/console/3-2-results.light.jpg" alt="The results deck" width="1152" height="650" loading="lazy" decoding="async">
  <img class="dark-only"  src="/console/3-2-results.dark.jpg"  alt="The results deck" width="1152" height="650" loading="lazy" decoding="async">
</figure>

Rows land in the deck at the bottom. A column head sorts them, a field narrows them, and they can be saved as CSV. An IRI already on the map is marked, and the header says how many are.

<p class="keys"><span class="keys-k">Keys</span> <kbd>click</kbd> <kbd>↵</kbd></p>

## Results drawn on the map {#rows-on-the-map}

<figure class="shot">
  <img class="light-only" src="/console/3-3-rows-on-the-map.light.jpg" alt="Results drawn on the map" width="1152" height="650" loading="lazy" decoding="async">
  <img class="dark-only"  src="/console/3-3-rows-on-the-map.dark.jpg"  alt="Results drawn on the map" width="1152" height="650" loading="lazy" decoding="async">
</figure>

Rows with a subject, predicate and object can be drawn on the stage as a small graph of their own, to see the shape of an answer rather than read it.

## Go to any IRI, or find by name {#go-to}

<figure class="shot">
  <img class="light-only" src="/console/3-4-go-to.light.jpg" alt="Go to any IRI, or find by name" width="1152" height="650" loading="lazy" decoding="async">
  <img class="dark-only"  src="/console/3-4-go-to.dark.jpg"  alt="Go to any IRI, or find by name" width="1152" height="650" loading="lazy" decoding="async">
</figure>

i opens a field: paste an IRI to go straight to it (or choose among the graphs that hold it), or type part of a label to find matching terms in the graph in focus.

<p class="keys"><span class="keys-k">Keys</span> <kbd>i</kbd> <kbd>↵</kbd></p>

---

<p class="pager">[← Inside a graph](/console/inside-a-graph) · [All of the console](/console/) · [Shapes →](/console/shapes)</p>
