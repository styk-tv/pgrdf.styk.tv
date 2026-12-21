---
title: "Compare"
description: "What differs between two graphs?"
order: 5
outline: [2, 2]
---

# Compare

<p class="page-q">What differs between two graphs?</p>

::: info WHAT pgRDF DOES UNDERNEATH
Comparison is a **ground set difference**, plus blank-node components matched by their RDFC-1.0 component digest — so two graphs that differ only in how their blank nodes are named compare as equal.
:::

## Two graphs side by side {#diff}

<figure class="shot">
  <img class="light-only" src="/console/5-1-diff.light.jpg" alt="Two graphs side by side" width="1152" height="650" loading="lazy" decoding="async">
  <img class="dark-only"  src="/console/5-1-diff.dark.jpg"  alt="Two graphs side by side" width="1152" height="650" loading="lazy" decoding="async">
</figure>

⇧-click a second graph to compare the two: per predicate and per class, what only one of them holds, with the rows a click away.

<p class="keys"><span class="keys-k">Keys</span> <kbd>⇧click</kbd></p>

---

<p class="pager">[← Shapes](/console/shapes) · [All of the console](/console/) · [Agents →](/console/mcp-agents)</p>
