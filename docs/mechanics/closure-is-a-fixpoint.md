---
title: "Closure is a fixpoint, not a pass"
description: "Reasoning is not one sweep over the data. It is repeated until a whole pass adds nothing — and the round that adds nothing is the one that proves the answer."
order: 12
outline: [2, 2]
---

# Closure is a fixpoint, not a pass

<p class="page-q">When is reasoning finished?</p>

Not after one pass. Rules produce triples, and those triples are themselves input to the same rules — so a pass that added anything might have made another pass productive. Reasoning stops when a complete pass over everything adds **nothing**.

That last round is not wasted work. It is the only evidence that the answer is complete.

<ClosureRounds />

<p class="behind"><span class="behind-k">measured</span> Computed by applying the rules round by round over <a href="/graphs/people.asserted.nt"><code>people.asserted.nt</code></a>. The result reproduces <a href="/graphs/people.inferred.nt"><code>people.inferred.nt</code></a> exactly — 124 triples, no difference in either direction. <span class="tag measured">measured</span></p>

## Round 2 is the whole argument {#round2}

Three of round 1's rules touch the data: `prp-inv` turns 14 `ex:worksOn` statements into `ex:staffedBy`, `prp-symp` reverses 8 `ex:knows`, and `rdfs9` makes 10 job-holders into `foaf:Person`s.

The fourth does something different. `rdfs11` composes `ex:Engineer ⊑ foaf:Person` with `foaf:Person ⊑ foaf:Agent` and writes down `ex:Engineer ⊑ foaf:Agent` — **a schema triple, not a fact about anybody**. No person is affected by it in round 1.

Then round 2 runs, and that axiom is now in the graph. `rdfs9` fires against it, and ten people become `foaf:Agent`s.

<p class="lede">Nothing about round 2 could have happened in round 1. The rule was there, the people were there, and the axiom it needed did not exist until round 1 created it.</p>

That is the thing a single pass gets wrong, and it is not a corner case — it is what happens any time an ontology has more than one level.

## Why this is cheap to be right about {#cheap}

The obvious worry is cost: are we re-reading everything, repeatedly, forever?

No, for two reasons that are both structural rather than clever.

**It terminates.** The rules in these profiles only ever *add* triples drawn from terms already present. The set of possible triples is finite, the graph only grows, so the sequence must stop. It is not stopped by a round limit or a timeout — it runs out of things to conclude.

**It is written down once.** The closure is [materialized](/mechanics/what-reasoning-added) — stored as ordinary triples in ordinary tables. The rounds happen when you materialize, not when you query. Every subsequent query reads a graph that already contains everything, at the cost of reading a table.

That trade is the entire reason the ordering exists: [reason once, then validate and query as many times as you like](/mechanics/validate-after-reasoning).

## What the shape of the chart tells you {#shape}

Look at the proportions rather than the numbers. The asserted block never moves — 78 triples in every round, because reasoning never edits what you wrote. Everything above it is derived, and the derived part grows by 36, then by 10, then by 0.

**The additions shrink.** That is typical, not guaranteed: each round works on a graph where the easy consequences are already drawn. A graph with a deeper class hierarchy takes more rounds; one with no composable axioms finishes in two, the second of which adds nothing.

And a graph where reasoning adds nothing at all in round 1 is worth looking at closely — it usually means [the axioms you thought you loaded are not there](/mechanics/empty-pass).

## The honest caveat {#caveat}

This figure counts rounds of the rules, over this graph. It is not a benchmark, and the number of rounds is a property of the ontology's shape, not of the engine's speed.

What it does establish is the shape of the computation, and that the shape is *checkable*: the published asserted graph, put through the published rules, yields the published inferred graph, to the triple. Anyone can repeat it. That is the standard every number on this site is held to.

<p class="go"><a href="/mechanics/run-a-query-here">Query both graphs in your browser →</a></p>

---

<p class="pager"><a href="/mechanics/what-reasoning-added">← Facts you did not write</a> · <a href="/mechanics/">All the mechanics</a> · <a href="/mechanics/domain-and-range">Domain and range do not check →</a></p>
