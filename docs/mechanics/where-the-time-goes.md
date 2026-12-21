---
title: "Where the time goes"
description: "The same seventy triples, imported twice, byte for byte. The second is 47× faster, and the whole difference sits in one phase: giving terms their integer names."
order: 19
outline: [2, 2]
---

# Where the time goes

<p class="page-q">What is actually slow about loading RDF?</p>

Not parsing. Not writing rows. **Naming things.**

[Where SPARQL becomes SQL](/mechanics/sparql-becomes-sql) explains the mechanism: every distinct RDF term is stored once with a `bigint` id, and the quad table holds ids rather than strings. That page tells you the trick. This one shows you what it costs, and what it saves, in measured milliseconds.

<WhereTheTimeGoes />

## The experiment {#experiment}

One file: a chain of seventy links, seventy triples, seventy-two distinct terms. It goes in twice.

The first import lands on an engine that has never seen any of those IRIs. The second puts the identical bytes into a different, empty graph a moment later — same parser, same code path, and the engine reports the same `source_digest` for both, so there is no question of the input having changed.

<p class="lede">Fifty-nine milliseconds, then one and a quarter. The data was the same; only the engine's memory of the names was different.</p>

## Reading the bars {#bars}

Both bars are on one linear scale, which is the only honest way to show a difference this size. The second one is the sliver.

| phase | cold | warm | what it is |
|---|---|---|---|
| **dictionary** | **57.326 ms** | **0.088 ms** | resolving each term to its integer id |
| parse | 0.142 ms | 0.072 ms | turning text into triples |
| insert | 1.303 ms | 1.078 ms | writing the quad rows |
| **total** | **58.832 ms** | **1.250 ms** | |

Parse barely moves. Insert barely moves — writing seventy rows costs about a millisecond either way, because that is genuinely seventy rows of work. The dictionary phase falls by a factor of **651**, and it takes the whole import's cost with it.

Which means the honest summary of the cold import is: *97% of it was a one-time cost, and it is not going to be paid again.*

## The counters say why {#counters}

Two numbers in the engine's own report settle it.

| | cold | warm |
|---|---|---|
| database round trips for terms | **72** | **0** |
| shared-memory cache hits | **0** | **72** |

Seventy-two is not a number anyone chose. It is the count of distinct terms in the file — seventy-one nodes and one predicate — and the figure above asks your own browser to count them, live, so the two numbers can be seen to be the same number.

Cold, the engine goes to the database once per term. Warm, it goes nowhere: each term is already in shared memory with its id, and seventy-two lookups are served without leaving the process.

## Why this shape matters {#why}

Three consequences, and the third is the one that changes how you plan work.

- **Cost is per distinct term, not per triple.** Ten million triples that reuse the same thousand predicates and classes pay for a thousand names. A graph's *vocabulary* is what the dictionary charges for, and vocabularies are small and finite where data is not.
- **It is paid once, by whoever gets there first.** The second import did not benefit from being second in some bookkeeping sense — it benefited because the terms already existed. Any later query that mentions `foaf:Person` gets the same discount.
- **After resolution there are no strings in the hot path.** Every constant in a query resolves to an id up front, and the scan compares integers. That is why a [property path](/mechanics/the-walk-that-stopped) or a [shape target](/mechanics/shape-targets) over a large graph stays an index operation rather than a string comparison over millions of rows.

<p class="behind"><span class="behind-k">and the failure mode it creates</span> A term that is not in the dictionary resolves to <code>−1</code>. No row carries <code>−1</code>, so a misspelled predicate produces a well-formed statement that matches nothing — <a href="/mechanics/a-typo-compiles">instantly, and without an error</a>. The same lookup that makes the engine fast is the one that makes a typo silent.</p>

## Measured {#measured}

One engine, one session, two imports of the same file minutes apart. Timings are the engine's own per-phase report, not wall-clock from outside.

| | cold | warm | ratio |
|---|---|---|---|
| `dict_ms` | 57.326 | 0.088 | **651×** |
| `parse_ms` | 0.142 | 0.072 | 2.0× |
| `insert_ms` | 1.303 | 1.078 | 1.2× |
| `elapsed_ms` | 58.832 | 1.250 | **47×** |
| `dict_db_calls` | 72 | 0 | |
| `shmem_cache_hits` | 0 | 72 | |
| `triples_stored` | 70 | 70 | |
| `source_digest` | `50cd4ffd…` | `50cd4ffd…` | identical |

These are figures from one bench on one class of hardware, and the absolute numbers will differ on yours. The **ratio** and the **shape** are the claim: the dictionary dominates a cold load, collapses on a warm one, and the other phases barely notice either way. <span class="tag measured">measured</span>

---

<p class="pager"><a href="/mechanics/sparql-becomes-sql">← Where SPARQL becomes SQL</a> · <a href="/mechanics/">All the mechanics</a> · <a href="/mechanics/a-typo-compiles">A typo compiles →</a></p>
