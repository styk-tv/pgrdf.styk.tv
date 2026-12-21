---
title: "What a digest proves"
description: "A digest over exported bytes identifies one stored copy. Identity of meaning needs canonical relabelling first — and a budget that refuses rather than approximating."
order: 7
outline: [2, 2]
---

# What a digest proves

<p class="page-q">Two graphs, two hashes. What have I learnt?</p>

It depends entirely on what was hashed, and the difference is not a nuance.

<DigestProof />

<p class="behind"><span class="behind-k">about the numbers</span> The hex values are stand-ins, not sha256 output. What is real in the figure is <strong>which pairs match</strong>, and the refusal — that is pgRDF's behaviour, not an illustration of it.</p>

## Why the bytes can never settle it {#bytes}

Blank node labels are **minted per parse**. Load one file twice and you get two graphs that mean exactly the same thing and serialise to different bytes — not occasionally, not until something is fixed, but forever.

How much of a real graph is affected is a question with a measured answer. In pgRDF's own canonicalization notes, for the graph they tested against: **531 of 948 triples ride blank nodes**, and two loads of one file differ *only* in labels.

<p class="lede">A byte digest is a perfectly good answer to "is this the same stored copy?" It is a useless answer to "is this the same graph?", and the two questions look identical until the day they do not.</p>

That is the trap worth naming. A byte digest *works* — reproducibly, every time — on a graph you never reloaded. It starts lying the first time you restore a backup, move a graph, or load the same source into a second database.

## What `graph_digest` actually does {#canon}

Three steps, in order:

1. **canonical blank-node relabelling**, per the W3C RDF Canonicalization algorithm (RDFC-1.0)
2. **canonical N-Quads serialization**
3. **sha256**

The algorithm label is `rdfc-1.0-sha256`, and it is part of the interface contract rather than an implementation detail — because a digest whose algorithm you cannot name is a number you cannot compare to anything.

Which brings up the thing people most often get wrong: **these values are not comparable with first-degree structural pins.** By design. A digest from a different algorithm is not a worse version of this one, it is a different measurement, and comparing the two answers no question at all.

## The contract, in both directions {#contract}

pgRDF states what it guarantees, which is worth more than a promise that it works:

- the same source parsed into **two fresh graphs** produces **equal** `graph_digest`, while their byte serializations differ
- **genuinely different graphs** produce **unequal** digests — the conclusive direction
- the W3C `rdf-canon` conformance subset passes as regression fixtures

Note which of those is called conclusive. Unequal digests settle the matter: the graphs are not the same. Equal digests say the graphs canonicalise identically, which for every practical purpose is sameness of meaning, resting on sha256 being what sha256 is.

That asymmetry is true of every hash. It is stated here because it is the sort of thing that goes unstated and then gets over-read.

## The budget refuses {#budget}

RDFC-1.0 is **worst-case exponential** on adversarial automorphic blank-node structures — graphs built, deliberately or by accident, so that no cheap distinguishing signal separates their blank nodes.

pgRDF puts a complexity guard in front of it. And the guard **raises**.

It does not return a partial digest. It does not fall back to a cheaper algorithm and label the result the same way. It does not time out and hand back whatever it had. Past the budget, the call refuses — [`XX000` by message, today](/mechanics/refusal-or-fault#xx000) — and you get no digest at all.

<p class="lede">An approximate digest is worse than no digest, because it is indistinguishable from a real one and will be compared to real ones for years.</p>

This is the same disposition as [strict validation](/mechanics/strict-mode) refusing a shapes graph that selects nothing, and [a NUL-bearing load](/lld/the-dictionary#nul) refusing as a whole. Three different subsystems, one rule: where the guarantee cannot be met, say so rather than producing something shaped like an answer.

## Where this lands in practice {#practice}

A [checkpoint](/mechanics/the-loop) records a digest alongside its verdict, and that pairing is the point: the verdict says *this graph conformed*, and the digest says *and this is which graph*.

With a byte digest, that second half silently stops being true after any reload. With a canonical one, it survives the graph being exported, restored, copied and loaded somewhere else — which is the only circumstance in which anybody ever needs to check it.

---

<p class="pager"><a href="/lld/the-staged-loader">← Four phases, four backends</a> · <a href="/lld/">How it is built</a> · <a href="/lld/counting-without-waiting">Counting without waiting →</a></p>
