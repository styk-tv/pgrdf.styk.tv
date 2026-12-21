---
title: "One word, two thousand rows"
description: "A single declaration that a property is transitive, read by a profile that knows the word, turns a walk the engine can run out of into an edge it can look up."
order: 20
outline: [2, 2]
---

# One word, two thousand rows

<p class="page-q">The bounded walk gave a wrong answer. What actually fixes it?</p>

Not a bigger bound. Writing the conclusion down.

[The walk that stopped](/mechanics/the-walk-that-stopped) ended on an uncomfortable note: `ASK { ex:n0 ex:partOf+ ex:n70 }` returns `false` over a graph where the connection plainly exists, because the walk gives up at sixty-four steps. Raising `path_max_depth` moves the cliff. It does not remove it.

This page removes it, with one triple and the right profile.

<WatchItClose />

## The triple that does the work {#declaration}

```turtle
ex:partOf a owl:TransitiveProperty .
```

That is the entire input change. It says nothing about `n0`, nothing about `n70`, nothing about any pair. It is a statement **about the property** — and it is the kind of statement an ontology exists to carry.

Everything after this is a consequence of that one line meeting a reasoner that knows what the line means.

## Which is exactly what a profile is {#profiles}

Run the reasoner under `rdfs` and **nothing happens**. Zero triples written, in eight hundredths of a millisecond.

That is not a failure and not a bug. RDFS has rules for subclass, subproperty, domain and range — it does not have a rule for transitivity. It read the declaration, found no rule that fires on it, and correctly did nothing. A profile is a **promise about which conclusions will be drawn**, and `rdfs` never promised this one.

<p class="lede">The word was in the file the whole time. What changed was whether anything was listening for it.</p>

Run the same graph under `owl-rl` and the rule exists. Two thousand four hundred and eighty-five `ex:partOf` edges come out — every pair of nodes the chain connects, each one now an actual row in the table.

## Why 2,485 is the right number {#count}

Seventy-one nodes in a line. Transitivity says that if `a` is part of `b` and `b` is part of `c`, then `a` is part of `c` — applied to exhaustion, that is every pair `(i, j)` where `i` comes before `j`.

For seventy-one nodes that is 71 × 70 ÷ 2 = **2,485**.

You do not have to take the arithmetic on trust, and you do not have to take the engine's word either. The figure above hands the **asserted** seventy-triple file to an engine in your own browser and asks it to count the implied pairs by walking — uncapped. It returns 2,485. The engine wrote down exactly what the data implied: no more, and no fewer.

## What it costs, stated plainly {#cost}

Seventy-one triples went in. Two thousand five hundred and sixty-one came out. **Thirty-six times the data**, to answer one shape of question without walking.

| | asserted | after `owl-rl` |
|---|---|---|
| `ex:partOf` | 70 | **2,485** |
| `rdf:type` | 1 | 76 |
| total | 71 | **2,561** |

The seventy-five new type triples are OWL RL's bookkeeping — every node becomes an `owl:Thing`, and the two standard class axioms arrive. They are not the point, but they are real rows and this page is not going to pretend they aren't.

<p class="behind"><span class="behind-k">the trade, in one line</span> A bounded walk is cheap to store and can be wrong. A materialized closure is always right and costs quadratic space. Transitivity over a <em>chain</em> is the worst case for that trade; over a shallow hierarchy — which is what most real <code>subClassOf</code> and <code>partOf</code> graphs are — the closure is a small multiple, not a square.</p>

## And then it is just a row {#row}

The last step is the one worth remembering.

```sparql
ASK { ex:n0 ex:partOf ex:n70 }
```

No `+`. No path operator at all. `true`, with the completeness counter at `0 / 0`, because there is no walk to bound — the conclusion is a row, and [finding a row is what the database was already good at](/mechanics/sparql-becomes-sql).

This is what [reasoning is actually for](/mechanics/what-reasoning-added), stated in the most practical possible terms: it moves work from query time to load time, and in doing so it moves an answer from *bounded and sometimes wrong* to *looked up and always right*. The [depth cap](/mechanics/the-walk-that-stopped) has not changed. It simply has nothing left to bite.

## Measured {#measured}

One graph: seventy chain links plus one `owl:TransitiveProperty` declaration. Both profiles run on the same imported data.

| | `rdfs` | `owl-rl` |
|---|---|---|
| inferred triples written | **0** | **2,490** |
| `reason_ms` | 0.080 | 7.231 |
| `write_ms` | 0.041 | 12.817 |
| resulting `ex:partOf` rows | 70 | 2,485 |
| `ASK n0 partOf+ n70` | `false` · truncations **1** | `true` · **0 / 0** |
| `ASK n0 partOf n70` | `false` | **`true`** · 0 / 0 |

Reasoning itself took 7.2 ms and writing the rows 12.8 ms. The call's wall time was longer, because the engine also refreshed PostgreSQL's table statistics after a row count change of that size — a one-off that scales with the table it is attached to, not with these 2,490 rows, so it is not a number worth carrying away from a shared bench. <span class="tag measured">measured</span>

The implied-pair count in the figure is computed live, in your browser, by an uncapped walk over the asserted file — and it agrees with the engine at 2,485.

---

<p class="pager"><a href="/mechanics/the-walk-that-stopped">← The walk that stopped</a> · <a href="/mechanics/">All the mechanics</a> · <a href="/mechanics/closure-is-a-fixpoint">Closure is a fixpoint →</a></p>
