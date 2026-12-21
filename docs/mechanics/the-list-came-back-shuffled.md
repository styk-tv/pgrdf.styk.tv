---
title: "The list came back shuffled"
description: "An RDF list is ordered. A SPARQL query reads it as a set. Every member returns, correctly, in an order nobody asked for and nothing marks as arbitrary."
order: 21
outline: [2, 2]
---

# The list came back shuffled

<p class="page-q">Every value came back. Is the answer right?</p>

That depends entirely on whether the order mattered, and nothing in the result will tell you it was lost.

This is the third member of a family. [A short answer](/mechanics/every-row-was-true) returns fewer rows than exist. [A bounded walk](/mechanics/the-walk-that-stopped) returns a `false` that should be `true`. Here, **every row is correct, the set is complete, and the arrangement is gone** — which is the hardest of the three to notice, because there is nothing to count.

<WatchItList />

## Brackets are a convenience {#brackets}

```turtle
sh:in ( "draft" "in-review" "published" "withdrawn" )
```

That is one line, and it looks like one thing. It is not. RDF has no list type — the parentheses are shorthand that the parser expands into a chain of unnamed cells:

| | holds the value | points at the rest |
|---|---|---|
| cell 1 | `"draft"` | cell 2 |
| cell 2 | `"in-review"` | cell 3 |
| cell 3 | `"published"` | cell 4 |
| cell 4 | `"withdrawn"` | `rdf:nil` |

Eight triples for four values. And the crucial part: **the order is not stored anywhere.** There is no position, no index, no sequence number. The order *is* the chain — it exists only as the shape of the links, and you get it back only by following them.

## Which a set-based query does not do {#set}

SPARQL answers with a bag of solutions. `rdf:rest*` finds every cell reachable from the head, which is all of them, and then `rdf:first` takes each one's value. Four values, every time, correct every time.

The order those four arrive in is whatever the join produced. It is not random — it is deterministic for a given engine, data and plan, which is exactly what makes it dangerous. It looks stable. It will look stable in testing.

<p class="lede">Three readings of one list, in the figure above, give three different orders. Each is a correct answer, because none of them asked about order.</p>

## When it matters and when it does not {#matters}

For `sh:in` specifically, **it does not matter at all**. The constraint asks whether a value is one of the allowed ones, which is a membership question, and membership is exactly the part that survives. A shape graph read this way is read correctly.

It matters the moment a list means a sequence, and in practice lists usually do:

- a pipeline or workflow — `ex:stages ( :intake :review :approve :publish )`
- a priority or fallback order — which endpoint to try first
- a version chain, a table of contents, an argument list, a route
- anything a person wrote in a deliberate order and expects to read back

In every one of those a complete set in the wrong order is **worse than a missing value**, because a missing value gets noticed.

## Getting the order back {#recover}

The order is in the graph. It just has to be asked for, and the way to ask is indirect enough that nobody writes it by accident.

```sparql
SELECT ?v (COUNT(?m) AS ?cellsToEnd) WHERE {
  ?ps sh:in ?l .
  ?l  rdf:rest* ?n .
  ?n  rdf:first ?v .
  ?n  rdf:rest*  ?m
} GROUP BY ?n ?v ORDER BY DESC(?cellsToEnd)
```

The last pattern is the trick: from any cell, `rdf:rest*` reaches that cell and every cell after it. So the head reaches the most and the final cell reaches the fewest, and **counting what each cell can still reach is the same as measuring how far it is from the end**.

For a four-item list the counts are 5, 4, 3, 2 — one more than the items remaining, because `rdf:nil` is reachable too. Order by that descending and the authored sequence comes back exactly, on both engines.

<p class="behind"><span class="behind-k">the honest reading</span> This is not a defect in either engine, and it is not a defect in SPARQL. It is what a set-based query language does with a structure whose meaning is its shape. The failure is in the assumption — that result order reflects authored order — and that assumption is never written down, which is why it is never checked.</p>

## What to actually do {#do}

- **If you only need membership, you are already fine.** `sh:in`, `owl:unionOf`, `owl:intersectionOf` and `sh:or` are all set-valued. Read them any way you like.
- **If the order carries meaning, order explicitly.** Either count cells as above, or do not use an RDF list — give each element an explicit `ex:position` integer and sort on it. A stored index is dull, obvious and impossible to get wrong by accident.
- **Never let an unordered query feed an ordered consumer.** This is the actual bug. A list read into a workflow runner, a UI that renders steps top to bottom, or a prompt assembled from fragments will run, render and read perfectly — in the wrong order, with no error anywhere.

## Measured {#measured}

One shape graph, fourteen triples, one four-item `sh:in` list. Three readings, two engines.

| reading | members | order returned |
|---|---|---|
| authored | — | draft · in-review · published · withdrawn |
| sequence path, engine A | **4 of 4** | in-review · published · withdrawn · draft |
| expanded patterns, engine A | **4 of 4** | published · in-review · draft · withdrawn |
| either form, pgRDF | **4 of 4** | draft · withdrawn · in-review · published |
| counted, **both engines** | **4 of 4** | **draft · in-review · published · withdrawn** |

Three different orders, four members every time, no warning on any call — `path_depth_truncations: 0`, `filter_clauses_dropped: 0`, `capped: false` throughout. There is nothing for an instrument to report, because nothing went wrong. <span class="tag measured">measured</span>

The figure re-asks the **membership** questions in your own browser, since membership is the one thing that does not vary. The orders above are what these engines returned on this data; the page's whole point is that they are not something to rely on.

---

<p class="pager"><a href="/mechanics/every-row-was-true">← Every row was true</a> · <a href="/mechanics/">All the mechanics</a> · <a href="/mechanics/which-graph-answered">Which graph answered? →</a></p>
