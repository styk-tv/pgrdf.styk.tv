---
title: "Inside a graph"
description: "What does this graph hold?"
order: 2
outline: [2, 2]
---

# Inside a graph

<p class="page-q">What does this graph hold?</p>

## The class map {#class-map}

<figure class="shot">
  <a href="/console/2-1-class-map.light.jpg" class="light-only" title="Full size"><img src="/console/2-1-class-map.light.webp" alt="The class map" width="960" height="542" loading="lazy" decoding="async"></a>
  <a href="/console/2-1-class-map.dark.jpg" class="dark-only" title="Full size"><img src="/console/2-1-class-map.dark.webp" alt="The class map" width="960" height="542" loading="lazy" decoding="async"></a>
</figure>

↵ on a graph opens its class map: every class that has instances, with the links between them drawn at right angles around the boxes. Selecting a class lights its neighbours and quiets the rest; its card gives its own words (label, definition, comment).

<p class="keys"><span class="keys-k">Keys</span> <kbd>↵</kbd> <kbd>⌫</kbd> <kbd>Tab</kbd> <kbd>arrows</kbd></p>

<p class="behind"><span class="behind-k">pgRDF behind it</span> <a href="/console/by-capability#sparql">SPARQL, translated to SQL</a> — <code>pgrdf.sparql</code> · <code>pgrdf.sparql_sql</code> · <code>pgrdf.sparql_parse</code></p>

## The two lists {#two-lists}

<figure class="shot">
  <a href="/console/2-2-two-lists.light.jpg" class="light-only" title="Full size"><img src="/console/2-2-two-lists.light.webp" alt="The two lists" width="960" height="542" loading="lazy" decoding="async"></a>
  <a href="/console/2-2-two-lists.dark.jpg" class="dark-only" title="Full size"><img src="/console/2-2-two-lists.dark.webp" alt="The two lists" width="960" height="542" loading="lazy" decoding="async"></a>
</figure>

m switches the class map for two lists: the graph's classes and predicates in columns, biggest first, up to 60 of each. A field in the trail narrows them as you type.

<p class="keys"><span class="keys-k">Keys</span> <kbd>m</kbd> <kbd>↵</kbd></p>

<p class="behind"><span class="behind-k">pgRDF behind it</span> <a href="/console/by-capability#sparql">SPARQL, translated to SQL</a> — <code>pgrdf.sparql</code> · <code>pgrdf.sparql_sql</code> · <code>pgrdf.sparql_parse</code></p>

## A class's instances, page by page {#instances}

<figure class="shot">
  <a href="/console/2-3-instances.light.jpg" class="light-only" title="Full size"><img src="/console/2-3-instances.light.webp" alt="A class's instances, page by page" width="960" height="542" loading="lazy" decoding="async"></a>
  <a href="/console/2-3-instances.dark.jpg" class="dark-only" title="Full size"><img src="/console/2-3-instances.dark.webp" alt="A class's instances, page by page" width="960" height="542" loading="lazy" decoding="async"></a>
</figure>

↵ on a class draws its instances, 40 at a time. The last box says how many more there are; ↵ on it, or zooming in on it, reads the next page beside the others. The line under the trail says how many of how many are drawn.

<p class="keys"><span class="keys-k">Keys</span> <kbd>↵</kbd> <kbd>zoom</kbd></p>

<p class="behind"><span class="behind-k">pgRDF behind it</span> <a href="/console/by-capability#sparql">SPARQL, translated to SQL</a> — <code>pgrdf.sparql</code> · <code>pgrdf.sparql_sql</code> · <code>pgrdf.sparql_parse</code></p>

## A term and its links {#term}

<figure class="shot">
  <a href="/console/2-4-term.light.jpg" class="light-only" title="Full size"><img src="/console/2-4-term.light.webp" alt="A term and its links" width="960" height="542" loading="lazy" decoding="async"></a>
  <a href="/console/2-4-term.dark.jpg" class="dark-only" title="Full size"><img src="/console/2-4-term.dark.webp" alt="A term and its links" width="960" height="542" loading="lazy" decoding="async"></a>
</figure>

↵ on any term draws its links in and out, a box per predicate with the values it leads to. Long predicates show the first few and a count of the rest. Literals, blank nodes and IRIs each have their own look.

<p class="keys"><span class="keys-k">Keys</span> <kbd>↵</kbd> <kbd>⌫</kbd></p>

<p class="behind"><span class="behind-k">pgRDF behind it</span> <a href="/console/by-capability#sparql">SPARQL, translated to SQL</a> — <code>pgrdf.sparql</code> · <code>pgrdf.sparql_sql</code> · <code>pgrdf.sparql_parse</code></p>

## Choose which predicates to draw {#predicate-flags}

<figure class="shot">
  <a href="/console/2-5-predicate-flags.light.jpg" class="light-only" title="Full size"><img src="/console/2-5-predicate-flags.light.webp" alt="Choose which predicates to draw" width="960" height="542" loading="lazy" decoding="async"></a>
  <a href="/console/2-5-predicate-flags.dark.jpg" class="dark-only" title="Full size"><img src="/console/2-5-predicate-flags.dark.webp" alt="Choose which predicates to draw" width="960" height="542" loading="lazy" decoding="async"></a>
</figure>

The predicates panel shows, folds or hides each predicate on a term or a class map, with presets that fold the W3C vocabularies. The line under the trail says what is folded or hidden, and a click on it opens the panel.

<p class="keys"><span class="keys-k">Keys</span> <kbd>e</kbd> <kbd>h</kbd> <kbd>⇧E</kbd></p>

<p class="behind"><span class="behind-k">pgRDF behind it</span> <a href="/console/by-capability#sparql">SPARQL, translated to SQL</a> — <code>pgrdf.sparql</code> · <code>pgrdf.sparql_sql</code> · <code>pgrdf.sparql_parse</code></p>

---

<p class="pager"><a href="/console/catalog">← The catalog</a> · <a href="/console/">All of the console</a> · <a href="/console/ask">Ask →</a></p>
