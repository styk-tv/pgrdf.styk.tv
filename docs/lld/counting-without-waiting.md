---
title: "Counting without waiting"
description: "Knowing how many triples a graph holds used to cost a full scan. Keeping the count as you write is easy; keeping it without making writers wait for each other is the design."
order: 8
outline: [2, 2]
---

# Counting without waiting

<p class="page-q">Why is a row count hard?</p>

Because the obvious implementation makes every writer wait for every other writer.

Before this design, listing the graphs ran one aggregate over the whole quad table on every call, so *knowing what you have* cost seconds on a large store. The fix is to keep the counts as you write. The interesting part is doing that without inventing a contention point.

## Why not just increment a row {#why-not}

One counter row per graph, updated on every write, is the first thing anyone writes. It is also a lock.

A writer that updates the graph's counter row holds that row to commit. The next writer of the same graph waits. Two transactions that touch the same two graphs in opposite order can deadlock on the counters alone — on bookkeeping, for graphs whose actual data never conflicted.

So nothing here updates a shared row on the write path.

## Inserts, not updates {#inserts}

Three tables, and the shape of each follows from "nothing waits":

| table | rows | written by |
|---|---|---|
| `_pgrdf_graph_counts` | one base row per graph | a fold, and whoever registers the graph |
| `_pgrdf_graph_count_deltas` | insert-only, one per engine write that changed a graph | every writer |
| `_pgrdf_graph_count_bypass` | insert-only, one per write that did **not** come through the engine | a trigger |

A graph's count is **its base plus the deltas a reader can see**. Writers only ever insert, so no writer waits on another for a count, and two transactions writing the same graphs in opposite order cannot deadlock on one.

A **fold** periodically moves finished deltas into the base row and raises a watermark to the fold's snapshot `xmin`. Every transaction below that point has ended, so every delta below it is either folded in or aborted — and a reader's index scan simply starts above the rows the fold deleted. A fold that finds a base row somebody else holds skips it rather than waiting.

Even opening a count row is kept off the write path. A writer never creates one, because it would hold the new row until it commits and the next writer of that graph would wait for it. The row is opened by whoever registers the graph — the engine when it creates one, and a trigger on the registry for a graph that arrives any other way, which is how every graph gets its row when a restore fills the registry.

## The mark only the engine can raise {#mark}

Here is the part that makes the numbers trustworthy rather than merely fast.

Two triggers stand on one backend-local mark that **only the engine's own statements raise, and nothing in SQL can set**:

- the delta table accepts an insert **only while the mark is up** — so a caller cannot choose what gets recorded
- a write to the quad table **while the mark is down** is a *bypass*: it leaves a row in the bypass log, and the graph's count is **unverified** until a scan that saw that write

So the count carries its own provenance. Write to the quad table directly, outside the engine's writers, and nothing breaks and nothing is hidden — the count simply stops claiming to be verified until a scan re-establishes it.

<p class="lede">The engine does not try to prevent you from writing to its tables. It arranges that it can always tell you whether its answer accounts for what you did.</p>

A bypass is attributed by visibility rather than by guesswork: it applies to a graph when the scan that last set the count *could not have seen it* — its transaction was not visible in that scan's snapshot, or it came later within the scan's own transaction.

## The rule about which graphs are counted {#which}

The default graph, and every id that has [a partition of its own](/lld/partitions-are-graphs).

A row written into an id with no partition lands in the default partition and records no delta. **Readers apply the same rule** — so a count that the writers do not keep is never reported as verified, whatever its row happens to say.

That symmetry is the whole trick of the design, repeated once more. The writers and the readers agree about what is counted, so there is no third place where the two can drift apart and nobody notices.

## The dictionary is counted the same way {#dictionary}

The term count lives in the same tables under a negative key, with `asserted` meaning *the number of terms*, and everything above holds for it unchanged — its bypass trigger sits on the dictionary table instead.

A negative graph id answers "no count" on the quad side, so the two never collide. And because the registry does not refuse a negative id, a graph can be registered there by hand: it is then a graph without a count, and the dictionary's row is never shown to it.

That is a small edge, documented rather than left to be discovered. Which is, by now, the recognisable house style.

---

<p class="pager"><a href="/lld/what-a-digest-proves">← What a digest proves</a> · <a href="/lld/">How it is built</a> · <a href="/lld/the-stable-surface">The stable surface →</a></p>
