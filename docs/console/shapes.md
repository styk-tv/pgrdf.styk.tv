---
title: "Shapes"
description: "Does my data meet its rules?"
order: 4
outline: [2, 2]
---

# Shapes

<p class="page-q">Does my data meet its rules?</p>

::: info WHAT pgRDF DOES UNDERNEATH
The panel reads the shapes graph's **NodeShapes, targets and property constraints** over SPARQL. It is strictly read-only: it never validates and never writes. Validation is a separate engine call, made only when you press the panel's own button — so looking at your shapes can never change your data.
:::

## A shapes graph, layer by layer {#shacl-panel}

<figure class="shot">
  <img class="light-only" src="/console/4-1-shacl-panel.light.jpg" alt="A shapes graph, layer by layer" width="1152" height="650" loading="lazy" decoding="async">
  <img class="dark-only"  src="/console/4-1-shacl-panel.dark.jpg"  alt="A shapes graph, layer by layer" width="1152" height="650" loading="lazy" decoding="async">
</figure>

The SHACL panel reads a shapes graph's constraints layer by layer, lists the data graphs where they apply, and lists the verdicts the engine has recorded against them, failing ones first. It also shows which SHACL features the engine supports.

## The lens {#lens}

<figure class="shot">
  <img class="light-only" src="/console/4-2-lens.light.jpg" alt="The lens" width="1152" height="650" loading="lazy" decoding="async">
  <img class="dark-only"  src="/console/4-2-lens.dark.jpg"  alt="The lens" width="1152" height="650" loading="lazy" decoding="async">
</figure>

Turn a shapes graph into a lens and lay it over the data: the classes its shapes target are ringed with a badge per layer, the links they constrain are dashed, and a box's card says what the shapes ask of it. The lens only reads; nothing is validated or written.

## What the shapes ask {#lens-rules}

<figure class="shot">
  <img class="light-only" src="/console/4-3-lens-rules.light.jpg" alt="What the shapes ask" width="1152" height="650" loading="lazy" decoding="async">
  <img class="dark-only"  src="/console/4-3-lens-rules.dark.jpg"  alt="What the shapes ask" width="1152" height="650" loading="lazy" decoding="async">
</figure>

On a term, the predicates a shape constrains are marked, and the results of a constrained predicate carry its rule (minCount, datatype and so on), so the rows can be read against it.

---

<p class="pager">[← Ask](/console/ask) · [All of the console](/console/) · [Compare →](/console/compare)</p>
