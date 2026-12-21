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

Two limits, and they are the reason this page exists rather than a sentence elsewhere.

**Only `sh:targetClass` is counted.** If the shapes graph declares *any* `sh:targetNode`, `sh:targetSubjectsOf` or `sh:targetObjectsOf`, VACUOUS is never reported — even when those targets match nothing. The check errs deliberately towards not crying vacuous.

**Implicit class targets** — a shape that is itself a class — are not counted either.

Neither limit makes the guard dishonest. Both make it narrower than its name suggests, and a reader who assumed otherwise would be trusting it exactly where it does not reach. The habit from [the first page](/mechanics/empty-pass) is still the one that generalises: read coverage, then read the verdict.

<p class="go"><a href="/mechanics/shape-targets">The four ways a shape finds work →</a></p>

---

<p class="pager"><a href="/mechanics/strict-mode">← What the engine refuses</a> · <a href="/mechanics/">All the mechanics</a> · <a href="/mechanics/nothing-rests-on-nothing">Nothing rests on nothing →</a></p>
