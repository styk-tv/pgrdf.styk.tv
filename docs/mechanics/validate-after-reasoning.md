---
title: "Validate after you reason, never before"
description: "SHACL targets are stated in terms of classes. Whether a node is in a class is a question the ontology answers, and it answers it only after closure."
order: 2
outline: [2, 2]
---

# Validate after you reason, never before

<p class="page-q">Why is the order not a matter of taste?</p>

Because the two steps are not independent. One of them decides what the other is allowed to look at.

A SHACL shape finds its work through a **target**, and the most common target is a class: `sh:targetClass foaf:Person` means *judge every node that is a `foaf:Person`*. So before the validator can do anything, something has to answer the question *which nodes are `foaf:Person`s?*

That is not a question about the data. It is a question about the **ontology**, and the ontology's answer is only complete after reasoning has run.

## What that means in practice {#practice}

Validate first and you test the graph against the shapes that happened to match. Reason first and you test it against the shapes that **apply**.

The difference is not academic. On [the previous page](/mechanics/empty-pass), running the reasoner moves the verdict from `true` to `false` — not because the data got worse, but because a node entered the shape's scope and turned out to be incomplete. The failure was always there. It was unreachable.

::: info THE DIVISION OF LABOUR
The reasoner decides **what is in scope**. The validator decides **what is in order**. Swap them and the second one grades an empty exam.
:::

## It is enforced, not recommended {#enforced}

This is why pgRDF's lifecycle has an order at all, and why asking out of turn is refused rather than permitted with a warning:

```
import → materialize → validate → checkpoint
```

Through the console's tools, validating a graph that has not been materialized — or whose materialization the engine reports as stale — is **refused**, and the refusal hands back that order as the cure. You do not get a misleading green tick; you get told to reason first. <span class="tag gated">console v0.5.0 — release pending</span>

<p class="go"><a href="/console/mcp-tools#refusals">Which side refuses, and what it carries →</a></p>

---

<p class="pager"><a href="/mechanics/empty-pass">← The pass that means nothing</a> · <a href="/mechanics/">All the mechanics</a> · <a href="/mechanics/strict-mode">What the engine refuses →</a></p>
