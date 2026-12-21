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

## Watch it refuse {#watch}

Six steps over the same four lines of data — [the ones from domain and range](/mechanics/domain-and-range), where `ex:apollo` ends up both a Project and a Person. Validate first and the door refuses. Reason first and the violation is there to find.

<WatchItOrder />

The middle panel is the point. A shape targeting `ex:Project` selects **nothing** from the file as loaded, because nothing in the file says anything is an `ex:Project` — that follows from a range declaration, and following is what the reasoner does. Validate at that moment and you would get a perfectly honest report about zero nodes.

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

Asking for a verdict on a graph that has only been imported does not return a verdict. It returns a refusal naming the state it needed, the state it found, and the order that fixes it:

```
validate requires lifecycle state [materialized, validated]
  but <http://example.org/…> is 'ingested'
cure — order: import → materialize → validate → checkpoint
```

This one carries no SQLSTATE, because nothing in the engine went wrong. It is a **policy** refusal: the request was well-formed, the graph was healthy, and the answer was withheld because answering would have been misleading. <span class="tag gated">console v0.5.0 — release pending</span>

<p class="go"><a href="/console/mcp-tools#refusals">Which side refuses, and what it carries →</a></p>

## Measured {#measured}

Four triples in, `rdfs` profile, one shape. Run in that order and then in the wrong one:

| step | state | focus nodes | result |
|---|---|---|---|
| after `import` | `ingested` | 0 | `validate` → **refused**, policy, no SQLSTATE |
| after `materialize` | `materialized` | 2 | 4 inferred, `reason_ms` 0.064 |
| then `validate` | `validated` | 2 | 1 result — `ex:apollo`, `sh:Violation` |

The violation is `NotConstraintComponent` with `resultPath: null` — the shape says a Project must not be a Person, which is a statement about the node itself, not about any one of its properties. 4.1 ms.

Both halves of the figure above are reproduced in [ontosys](/mechanics/run-a-query-here) against the same two files, and the counts match: 4 triples → 0 focus nodes → no violation; 8 triples → 2 focus nodes → `ex:apollo`.

---

<p class="pager"><a href="/mechanics/empty-pass">← The pass that means nothing</a> · <a href="/mechanics/">All the mechanics</a> · <a href="/mechanics/strict-mode">What the engine refuses →</a></p>
