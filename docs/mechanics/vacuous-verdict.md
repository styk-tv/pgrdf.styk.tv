---
title: "A verdict for the empty case"
description: "The console does not take the engine's boolean as the last word. It counts what the shapes could have judged, and names the run VACUOUS when that count is zero."
order: 4
outline: [2, 2]
---

# A verdict for the empty case

<p class="page-q">Can a layer above do better than the boolean?</p>

::: warning WHICH LAYER YOU ARE ON
This page is about the **pgRDF console**, a separate program that calls the same engine. Validating from psql you will never see the verdict described here. <span class="tag gated">console v0.5.0 — release pending</span>
:::

The engine answers the question it was asked, correctly: does this graph conform? When nothing was in scope, the honest answer is yes. [The problem](/mechanics/empty-pass) is that *yes* is also the answer when everything was in scope and everything was fine.

So the console asks a second question the engine was never asked: **how much was there to judge?**

## It runs its own count {#count}

Not derived from the engine's report — a separate SPARQL query, over the data graph:

> the distinct subjects whose `rdf:type` is a class that some shape names with `sh:targetClass`

That number comes back as the focus node count, beside the verdict. It is the coverage column from [the table](/mechanics/empty-pass#coverage), computed rather than left to the reader's vigilance.

When the engine says conforms, **and** that count is zero, **and** the shapes graph declares no other kind of target at all, the console reports the run as **VACUOUS** and attaches a warning in those words: conforms, with zero focus nodes, so nothing was checked.

Note what did *not* happen: the engine's `conforms: true` is passed through verbatim. The console sets a verdict beside it rather than rewriting it. Nobody is being protected by having the truth edited.

## Where the count stops {#limits}

The count sees classes named by `sh:targetClass`, and a shape that is itself both an `rdfs:Class` and a `sh:NodeShape`. It does **not** count `sh:targetNode`, `sh:targetSubjectsOf` or `sh:targetObjectsOf` — and if the shapes graph declares any of those, VACUOUS is not reported at all, even when they match nothing.

That narrowness is deliberate: the check errs towards saying nothing rather than towards crying vacuous. But narrower than its name suggests is exactly where a reader gets hurt, so the reach is worth knowing exactly rather than approximately.

<p class="go"><a href="/mechanics/what-the-count-sees">What the count actually counts, measured →</a></p>

---

<p class="pager"><a href="/mechanics/strict-mode">← What the engine refuses</a> · <a href="/mechanics/">All the mechanics</a> · <a href="/mechanics/what-the-count-sees">What the count actually counts →</a></p>
