---
title: "The workbench"
description: "Where do I write SPARQL and read the SQL?"
order: 8
outline: [2, 2]
---

# The workbench

<p class="page-q">Where do I write SPARQL and read the SQL?</p>

::: info WHAT pgRDF DOES UNDERNEATH
The workbench is a **SPARQL editor beside the SQL pgRDF translates it into** — the engine's dry-run, not a guess — plus the lifecycle actions `materialize`, `validate` and `checkpoint`.
:::

## A graph in the workbench {#browse}

<p class="shot-pending">Screenshot still being taken. <span class="tag roadmap">picture pending</span></p>

Text mode lists the graphs on the left; a graph shows its summary, how it was built, ready-made queries, a preview of its triples and its top classes, with lifecycle actions above.

<p class="keys"><span class="keys-k">Keys</span> <kbd>X</kbd></p>

## SPARQL and the SQL it becomes {#sparql}

<p class="shot-pending">Screenshot still being taken. <span class="tag roadmap">picture pending</span></p>

Write SPARQL, run it, and read the SQL pgRDF turns it into, side by side. The reference inspector shows a term's links in and out and can open it on the map.

<p class="keys"><span class="keys-k">Keys</span> <kbd>⌘↵</kbd></p>

---

<p class="pager">[← Getting around](/console/getting-around) · [All of the console](/console/) · [Running it →](/console/running)</p>
