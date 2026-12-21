---
title: "The loop, and where it stops"
description: "import, materialize, validate, checkpoint — four stages in an enforced order. Three of the four runs below stop before the end."
order: 9
outline: [2, 2]
---

# The loop, and where it stops

<p class="page-q">What actually happens to a graph, and what stops it?</p>

Four stages, in one order. Run them and watch — but the interesting runs are the three that do not finish.

<TheLoop />

## Why an order at all {#order}

Each stage depends on the one before it having happened, and not in a vague architectural sense.

`validate` needs to know which nodes are in a shape's class, and [class membership is what materialization computes](/mechanics/validate-after-reasoning). `checkpoint` freezes a graph together with the verdict that justified it, so it needs a verdict that judged something. Run them out of order and each one grades work the previous stage never did.

So the order is not a recommended practice with a note in the documentation. It is **refused**.

## Three ways to stop, and who stopped you {#stops}

The second run skips materialization and goes straight to validation. Nothing executes: the console refuses by name — *lifecycle ordering* — and hands back the correct order as the cure. No partial work, no misleading verdict.

The third run is the subtle one. Every stage succeeds. The engine returns `conforms: true`, truthfully, because the shapes selected nothing. [The console names that VACUOUS](/mechanics/vacuous-verdict) and `checkpoint` then refuses — *not validated*. **The boolean said true the whole way through** and the pipeline still stopped, which is the only kind of guarantee worth relying on.

The fourth run never gets started. Importing into a frozen graph is refused by **the database**, not the console, and it carries `55P03` because the engine was reached and declined.

That difference is the thing to take away: a policy name means the console declined by one of its own rules; an SQLSTATE means the database did. [They are answered in different places](/console/mcp-tools#refusals).

## What this is for {#why}

A pipeline that only checks whether each call returned successfully will happily freeze a graph nobody judged. A pipeline that dispatches on *which stage refused and who refused it* knows whether to fix its request, fix its order, or wake somebody.

That is the whole of failure-driven operation, in four boxes.

---

<p class="pager"><a href="/mechanics/">All the mechanics</a> · <a href="/mechanics/typed-refusal">Failure as a routing decision →</a></p>
