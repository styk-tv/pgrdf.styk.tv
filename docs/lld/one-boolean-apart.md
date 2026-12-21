---
title: "One boolean apart"
description: "Asserted and derived triples share a table and differ by one column. The hard part is not storing them — it is knowing whether the derivation is still current."
order: 5
outline: [2, 2]
---

# One boolean apart

<p class="page-q">Where do derived triples live?</p>

In the same table, with `is_inferred = TRUE`.

Not a shadow graph, not a separate store, not a view computed on demand. [Materialization](/mechanics/closure-is-a-fixpoint) writes its conclusions as ordinary rows beside the ones you loaded, and they are read by the same scans, through the same indexes, at the same cost.

That is the trade the whole reasoning design rests on: pay once at materialize time, then read a table forever.

## What the boolean buys {#buys}

Because derivation is a column rather than a location, three operations become easy that would otherwise be awkward:

- **counting them separately** — `count(*) FILTER (WHERE is_inferred)` tells you how much of a graph is conclusion rather than assertion
- **clearing them** without touching what you wrote
- **copying a graph faithfully** — a copy carries `is_inferred` rows verbatim, so entailment state survives the move rather than being silently discarded or silently re-derived

And one guard: dropping a graph in strict mode is **blocked by any inferred row**. You are asked to be explicit about discarding conclusions, rather than discovering later that they are gone.

It also means a triple cannot be both. [The partition's unique index](/lld/partitions-are-graphs#set) keys on `(subject, predicate, object)` and merely *includes* `is_inferred`, so a derived statement that you later assert does not become a second row.

## The question the boolean cannot answer {#stale}

Is this graph's materialization **current**?

`is_inferred` tells you there are conclusions. It cannot tell you whether they were drawn over the data that is there now. Load ten more triples and every inferred row stays exactly as it was, saying nothing about the fact that it is now potentially incomplete.

This is the single most dangerous gap in any reasoning store, because the failure is silent: a query reads a materialized graph, the rows are all real, and the answer is stale rather than wrong-looking.

## Why the engine has to answer it {#whoanswers}

The obvious fix is for the client to keep a ledger. It does not work, and the reason is structural rather than a matter of discipline.

<p class="lede">A client-side ledger sees only its own writes. Every other connection's writes are invisible to it, so its answer is a guess about a shared object.</p>

The engine's own design notes record what that costs, measured: a consumer re-counted live triples on every single call *precisely because it was guessing* — and a fleet-wide claim that entailment had never run, that the inferred count was zero, **stood for weeks while the true count was 1,464.**

Not a wrong number. A wrong number nobody could see was wrong, for weeks, because no single participant could see the whole object.

## Four states, and why one of them is `unknown` {#states}

So `materialize` — rare, and already heavyweight — records **when it ran** and **the asserted count it ran over**. Nothing on the hot write path touches that row, and the design notes say why in the plainest possible terms: a first draft stamped it on every write, and the parallel test suite immediately exposed the hazard, because the stamp's row lock is held to commit and collides with the table lock that creating a graph takes. It serialized concurrent writers.

The fact is instead derived at read time, into four states:

| state | means |
|---|---|
| `never` | never materialized, and no inferred rows |
| `unknown` | inferred rows, but no record of the run that made them |
| `stale` | the asserted count differs from the count materialized over |
| `current` | the counts agree |

`unknown` is the one worth admiring. It exists for graphs materialized by a release older than the record-keeping, and it survives until their next materialize. The engine could have reported those as `current`, or as `stale`, and either would have been a guess dressed as a fact.

It reports **unknown**, because that is what it knows. A fourth state is cheaper than a wrong answer in three.

## The limit, stated by the engine {#limit}

A write that leaves the asserted count **unchanged** — a delete matched by an insert — reads `current`.

That is a real hole, and it is in the engine's own notes rather than discovered by a user. It is the same count comparison clients were already relying on, now computed in one place over every connection's writes instead of one connection's.

<p class="lede">A guard with a documented limit is a guard. A guard with an undocumented limit is a trap, and the only difference between them is somebody writing the limit down.</p>

That distinction is the one this whole section keeps arriving at.

---

<p class="pager"><a href="/lld/partitions-are-graphs">← A graph is a partition</a> · <a href="/lld/">How it is built</a> · <a href="/lld/the-staged-loader">Four phases, four backends →</a></p>
