---
title: "Inside a graph"
description: "What does this graph hold?"
order: 2
outline: [2, 2]
---

# Inside a graph

<p class="page-q">What does this graph hold?</p>

::: info WHAT pgRDF DOES UNDERNEATH
Everything on this screen is a **SPARQL SELECT over one named graph**. The counts are true `COUNT`s, not estimates, and the links are drawn at right angles around the boxes rather than as a force-directed tangle.
:::

## The class map {#class-map}

<figure class="shot">
  <img class="light-only" src="/console/2-1-class-map.light.jpg" alt="The class map" width="1152" height="650" loading="lazy" decoding="async">
  <img class="dark-only"  src="/console/2-1-class-map.dark.jpg"  alt="The class map" width="1152" height="650" loading="lazy" decoding="async">
</figure>

↵ on a graph opens its class map: every class that has instances, with the links between them drawn at right angles around the boxes. Selecting a class lights its neighbours and quiets the rest; its card gives its own words (label, definition, comment).

<p class="keys"><span class="keys-k">Keys</span> <kbd>↵</kbd> <kbd>⌫</kbd> <kbd>Tab</kbd> <kbd>arrows</kbd></p>

## The two lists {#two-lists}

<figure class="shot">
  <img class="light-only" src="/console/2-2-two-lists.light.jpg" alt="The two lists" width="1152" height="650" loading="lazy" decoding="async">
  <img class="dark-only"  src="/console/2-2-two-lists.dark.jpg"  alt="The two lists" width="1152" height="650" loading="lazy" decoding="async">
</figure>

m switches the class map for two lists: the graph's classes and predicates in columns, biggest first, up to 60 of each. A field in the trail narrows them as you type.

<p class="keys"><span class="keys-k">Keys</span> <kbd>m</kbd> <kbd>↵</kbd></p>

## A class's instances, page by page {#instances}

<figure class="shot">
  <img class="light-only" src="/console/2-3-instances.light.jpg" alt="A class's instances, page by page" width="1152" height="650" loading="lazy" decoding="async">
  <img class="dark-only"  src="/console/2-3-instances.dark.jpg"  alt="A class's instances, page by page" width="1152" height="650" loading="lazy" decoding="async">
</figure>

↵ on a class draws its instances, 40 at a time. The last box says how many more there are; ↵ on it, or zooming in on it, reads the next page beside the others. The line under the trail says how many of how many are drawn.

<p class="keys"><span class="keys-k">Keys</span> <kbd>↵</kbd> <kbd>zoom</kbd></p>

## A term and its links {#term}

<figure class="shot">
  <img class="light-only" src="/console/2-4-term.light.jpg" alt="A term and its links" width="1152" height="650" loading="lazy" decoding="async">
  <img class="dark-only"  src="/console/2-4-term.dark.jpg"  alt="A term and its links" width="1152" height="650" loading="lazy" decoding="async">
</figure>

↵ on any term draws its links in and out, a box per predicate with the values it leads to. Long predicates show the first few and a count of the rest. Literals, blank nodes and IRIs each have their own look.

<p class="keys"><span class="keys-k">Keys</span> <kbd>↵</kbd> <kbd>⌫</kbd></p>

## Choose which predicates to draw {#predicate-flags}

<figure class="shot">
  <img class="light-only" src="/console/2-5-predicate-flags.light.jpg" alt="Choose which predicates to draw" width="1152" height="650" loading="lazy" decoding="async">
  <img class="dark-only"  src="/console/2-5-predicate-flags.dark.jpg"  alt="Choose which predicates to draw" width="1152" height="650" loading="lazy" decoding="async">
</figure>

The predicates panel shows, folds or hides each predicate on a term or a class map, with presets that fold the W3C vocabularies. The line under the trail says what is folded or hidden, and a click on it opens the panel.

<p class="keys"><span class="keys-k">Keys</span> <kbd>e</kbd> <kbd>h</kbd> <kbd>⇧E</kbd></p>

---

<p class="pager">[← The catalog](/console/catalog) · [All of the console](/console/) · [Ask →](/console/ask)</p>
