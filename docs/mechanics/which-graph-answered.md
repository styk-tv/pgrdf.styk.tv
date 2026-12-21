---
title: "Which graph answered?"
description: "Validation judges one graph. A SPARQL query with no GRAPH clause judges all of them at once — and can manufacture a violation that no graph holds."
order: 18
outline: [2, 2]
---

# Which graph answered?

<p class="page-q">Two values on one subject, and a shape that allows one. Is that a violation?</p>

Probably not. First find out how many graphs just answered you.

Everything on [the previous page](/mechanics/the-walk-that-stopped) was about an answer that came back **too short**. This is the opposite failure, and it is more common: an answer that comes back **too wide**, carrying rows from places you never meant to ask.

<WatchItScope />

## The asymmetry nobody mentions {#asymmetry}

A validation run takes a data graph and a shapes graph. Two arguments, two names. It judges that graph and no other, and its verdict is *about* that graph.

A SPARQL query takes no such argument. Write a pattern with no `GRAPH` clause and the default scope is the **union of every graph in the store** — today's import, last night's copy, the backup from the migration, a demo someone loaded in March and forgot.

<p class="lede">The validator and the query do not see the same world, and only one of them was ever asked to name which world it meant.</p>

So a `sh:maxCount 1` that passes cleanly on every graph individually can look broken the instant you check it with an unscoped query. Both results are correct. They are answers to different questions.

## Three ways this bites {#bites}

**It inflates counts.** The same true triple in three graphs is three rows, because SPARQL counts solutions, not facts. `COUNT(*)` triples. `COUNT(DISTINCT ?x)` does not, which is why the two can disagree and both be right.

**It manufactures contradictions.** One value per graph becomes two values on one subject. Nothing conflicts inside any graph; the conflict exists only in a union nobody built and nobody validates.

**It pulls in strangers.** The fourth step above is the one to watch: a second name for Alice arrives from a graph that is no part of the experiment. Not because anyone included it — because nobody excluded it. In a store that has been running a while, the number of graphs you did not think about only grows.

## No instrument fires {#silence}

This is the hard part, and it is worth sitting with.

The [completeness counter](/mechanics/every-row-was-true) reads `0 / 0`. Nothing was truncated. Nothing was dropped. `capped` is false. The call is, by every measure the engine reports, **the whole answer** — and it is, to the question that was asked.

There is no warning because nothing went wrong. The engine cannot know that your question was wider than your intent; a union query is a legitimate thing to want. [Refusals are for requests the engine cannot honour](/mechanics/refusal-or-fault), and this one it can.

<p class="behind"><span class="behind-k">the rule this leaves you with</span> Scope every query to a graph, and say which graph you used when you report the number. A measurement without its scope is not a measurement.</p>

## It is a real question — just a different one {#mirror}

Do not read any of this as "the union is wrong". Sometimes two graphs disagreeing is exactly what you want to find out.

But that is a **consistency** question — *do these two copies still agree?* — and it deserves to be asked deliberately, with both graphs named, against shapes written for it. It is not a shape violation, and filing it as one sends somebody to look for a bug inside a graph that does not have one.

```sparql
SELECT ?g (COUNT(?phone) AS ?values)
WHERE { GRAPH ?g { ex:alice ex:deskPhone ?phone } }
GROUP BY ?g
```

Group by the graph and the picture is immediate: who holds what, and how many. One row per graph with a `1` in it is two graphs that each conform. A single row with a `2` is a graph that genuinely has a problem. Those are not the same finding and they do not have the same fix.

## Measured {#measured}

Two graphs, each holding one desk phone for the same person, and one shape: `sh:targetClass foaf:Person`, `sh:path ex:deskPhone`, `sh:maxCount 1`.

| call | scope | result |
|---|---|---|
| `validate` | today's import | **conforms** — 1 focus node, 1 target class, 3.5 ms |
| `validate` | last night's copy | **conforms** — 1 focus node, 1 target class, 2.4 ms |
| `SELECT ?phone` | **none** | **2 rows** — two numbers on one person |
| `SELECT ?phone` | one graph | 1 row |
| `SELECT ?g (COUNT(…))` | grouped | `1` and `1` — one per graph |

Then the same store, asked for the person's name with no scope:

| | rows | distinct |
|---|---|---|
| `SELECT ?name` unscoped | **3** | **2** |
| grouped by graph | 1 · 1 · 1 | across **three** graphs |

Three. The experiment had two. The third was an unrelated example graph that happened to describe the same subject, and it answered because nothing told it not to. `path_depth_truncations: 0`, `filter_clauses_dropped: 0`, `capped: false` on every one of those calls. <span class="tag measured">measured</span>

The figure above reproduces the scoped and unscoped answers in your browser against three published files, where the union file is literally what an unscoped query is asking about.

---

<p class="pager"><a href="/mechanics/the-walk-that-stopped">← The walk that stopped</a> · <a href="/mechanics/">All the mechanics</a> · <a href="/mechanics/typed-refusal">What a refusal carries →</a></p>
