---
title: "Where each number comes from"
description: "The console's seven levels do not all read the same thing. One reads the engine's inventory, one reads a cache, three issue SPARQL, and one reads nothing new at all — and that decides how fresh the number on screen is."
order: 10
outline: [2, 2]
---

# Where each number comes from

<p class="page-q">The screen says 59 classes. Says who?</p>

Every interface puts numbers on a screen. Very few will tell you where any
particular number came from, and almost none will admit that two numbers in
the same window came from different places and were true at different moments.

The console has seven levels. They are not seven views of one query — they
read **four different kinds of source**, and which one you are on decides what
the number you are reading is actually a statement about.

## The four sources {#sources}

| | What it is | Freshness |
|---|---|---|
| **The engine** | pgRDF's own inventory and derived structures — graph counts, locks, materialization freshness, the class map, a diff | as fresh as the engine; the engine's own record |
| **The summary** | the console's cached census of one graph's classes and predicates, computed once per graph *content* | recomputed when the content changes, not when the clock moves |
| **SPARQL** | a query issued now, against the data now | now, and it cost a read to get |
| **Nothing** | rows already in hand, redrawn | as old as whenever you fetched them |

## Which level reads which {#levels}

| Level | Reads | Source |
|---|---|---|
| **Catalog** | every graph as a box: counts, locks, freshness; `owl:imports` as dashed lines | engine, plus one SPARQL read for the imports |
| **Class map** | one graph's classes, linked by the predicates between their instances | engine |
| **Two lists** | the biggest 60 classes and 60 predicates, in two columns | summary |
| **Class** | a class's instances, 40 at a time, up to 400 | SPARQL, paged with `OFFSET` |
| **Term** | one term, its links in and out, grouped by predicate, with the true count per predicate | SPARQL, capped per predicate |
| **Rows** | query results drawn as a small graph, up to 150 | nothing new |
| **Diff** | what only A holds, what only B holds, what both share | engine |

## Why this is worth knowing {#why}

Three consequences, in order of how much they will cost you.

**A number can be stale without being wrong.** The two lists come from a
summary computed per graph content. Change the graph and the summary follows;
leave the graph alone for a week and it stays right the whole week. It is not
a live count and does not pretend to be — but if you are watching a load run,
the level to watch it on is not that one.

**A number can be partial, and say so.** The class level shows 40 instances at
a time and stops at 400. The term level caps the links it draws per predicate
but prints **the true count beside each one** — "12 of 340". That second
number is the one that matters, and it is there precisely because a list of 12
with no denominator is a statement you cannot act on.

**Some numbers cost a read and some do not.** Going to the rows level redraws
what you already fetched: free, and exactly as old as the fetch. Going to a
class level issues SPARQL against a graph that may be very large. The
ready-made queries carry a warning on the heavy ones for this reason — not
because the query is wrong, but because its cost is not visible from its name.

## What the trail tells you {#trail}

The trail at the top names the level you are on. Under it a quieter line says
what the level holds **and what it is not drawing**:

```text
class map · 59 classes · 103 links · 4 predicates folded, 1 hidden
```

Read that line as two halves. The first half is a measurement. The second half
is a disclosure: five predicates exist in this graph and are not on your
screen, because you — or a preset — chose that.

An interface that drew the folded ones silently would be showing you a smaller
graph and letting you believe it was the whole one. This is the same instinct
that makes the engine [label every digest with its
method](/mechanics/two-files-one-graph) and the validator [count what it could
have judged](/mechanics/vacuous-verdict): a number that does not carry its own
scope is a number that will eventually be read as something it was not.

<p class="go"><a href="/console/a-view-you-can-cite">How a view gets named and handed over →</a></p>

---

<p class="pager"><a href="/console/inside-a-graph">← Inside a graph</a> · <a href="/console/">All of the console</a> · <a href="/console/a-view-you-can-cite">A view you can cite →</a></p>
