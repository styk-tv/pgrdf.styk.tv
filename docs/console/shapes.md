---
title: "Shapes"
description: "Does my data meet its rules?"
order: 4
outline: [2, 2]
---

# Shapes

<p class="page-q">Does my data meet its rules?</p>

## A shapes graph, layer by layer {#shacl-panel}

<figure class="shot">
  <a href="/console/4-1-shacl-panel.light.jpg" class="light-only" title="Full size"><img src="/console/4-1-shacl-panel.light.webp" alt="A shapes graph, layer by layer" width="960" height="542" loading="lazy" decoding="async"></a>
  <a href="/console/4-1-shacl-panel.dark.jpg" class="dark-only" title="Full size"><img src="/console/4-1-shacl-panel.dark.webp" alt="A shapes graph, layer by layer" width="960" height="542" loading="lazy" decoding="async"></a>
</figure>

The SHACL panel reads a shapes graph's constraints layer by layer, lists the data graphs where they apply, and lists the verdicts the engine has recorded against them, failing ones first. It also shows which SHACL features the engine supports.

<p class="behind"><span class="behind-k">pgRDF behind it</span> <a href="/console/by-capability#shacl">SHACL shapes</a> — <code>pgrdf.shacl_capability</code> · <code>pgrdf.graph_acts</code> · <code>pgrdf.sparql</code></p>

## The lens {#lens}

<figure class="shot">
  <a href="/console/4-2-lens.light.jpg" class="light-only" title="Full size"><img src="/console/4-2-lens.light.webp" alt="The lens" width="960" height="542" loading="lazy" decoding="async"></a>
  <a href="/console/4-2-lens.dark.jpg" class="dark-only" title="Full size"><img src="/console/4-2-lens.dark.webp" alt="The lens" width="960" height="542" loading="lazy" decoding="async"></a>
</figure>

Turn a shapes graph into a lens and lay it over the data: the classes its shapes target are ringed with a badge per layer, the links they constrain are dashed, and a box's card says what the shapes ask of it. The lens only reads; nothing is validated or written.

<p class="behind"><span class="behind-k">pgRDF behind it</span> <a href="/console/by-capability#shacl">SHACL shapes</a> — <code>pgrdf.shacl_capability</code> · <code>pgrdf.graph_acts</code> · <code>pgrdf.sparql</code></p>

## What the shapes ask {#lens-rules}

<figure class="shot">
  <a href="/console/4-3-lens-rules.light.jpg" class="light-only" title="Full size"><img src="/console/4-3-lens-rules.light.webp" alt="What the shapes ask" width="960" height="542" loading="lazy" decoding="async"></a>
  <a href="/console/4-3-lens-rules.dark.jpg" class="dark-only" title="Full size"><img src="/console/4-3-lens-rules.dark.webp" alt="What the shapes ask" width="960" height="542" loading="lazy" decoding="async"></a>
</figure>

On a term, the predicates a shape constrains are marked, and the results of a constrained predicate carry its rule (minCount, datatype and so on), so the rows can be read against it.

<p class="behind"><span class="behind-k">pgRDF behind it</span> <a href="/console/by-capability#shacl">SHACL shapes</a> — <code>pgrdf.shacl_capability</code> · <code>pgrdf.graph_acts</code> · <code>pgrdf.sparql</code></p>

---

<p class="pager"><a href="/console/ask">← Ask</a> · <a href="/console/">All of the console</a> · <a href="/console/compare">Compare →</a></p>
