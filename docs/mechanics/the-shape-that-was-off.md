---
title: "The shape that was off"
description: "One triple turns three violations into a clean, checkpointable pass. The focus count is unchanged, the shape inventory is identical, and the vacuity guard does not fire."
order: 23
outline: [2, 2]
---

# The shape that was off

<p class="page-q">The report says it conforms. How many rules actually ran?</p>

The report does not say, and on this page the answer is none.

SHACL lets a shape be switched off. Add `sh:deactivated true` and the shape is ignored during validation — and the 1.0 Recommendation puts the consequence in words worth reading twice: **all RDF terms conform to a deactivated shape**.

Not *no terms are checked*. Every term **passes**.

<WatchItOff />

## What the figure does {#what}

Three releases, none of which states a version, and a shape that says a release must. Run it and you get exactly what you want: three focus nodes, three results, one per release, each naming the failing path.

Then one triple goes into the shapes graph. Not a change to any rule, not a change to the data — one line someone added while they worked on something, or while a migration ran.

Run it again and it **conforms**, with `next: pgrdf_checkpoint`.

## Why the usual guard does not catch it {#guard}

This site has spent a lot of pages on [the pass that means nothing](/mechanics/empty-pass), and on the [VACUOUS verdict](/mechanics/vacuous-verdict) the console raises when a validation selects no focus nodes at all. That guard exists precisely to stop a meaningless `true` being mistaken for a meaningful one.

It does not fire here, and it is right not to:

| | shape off | shape on |
|---|---|---|
| focus nodes | **3** | **3** |
| target classes | 1 | 1 |
| results | **0** | 3 |
| `conforms` | **`true`** | `false` |

<p class="lede">The guard asks whether a shape <em>could</em> select anything. Here it could, and did — three nodes. It just said yes to all of them.</p>

Vacuity and deactivation are different failures that produce the same useless pass. A vacuous run has nothing to judge. A deactivated run has something to judge and declines to. Only the first leaves a mark in the focus count.

## The instruments agree with each other, and both are blind {#instruments}

This is the part that makes it worth a page rather than a footnote.

The shape inventory — the read that exists to tell you what a shapes graph contains and what it will judge — returns the **same answer, field for field**, for both graphs: one node shape, targeted, one property shape, zero untargeted. It flags shapes that have no target, because a shape that targets nothing judges nothing. It does not flag a shape that has a target and is switched off, which judges nothing just as thoroughly.

So across the verdict and the inventory together, exactly one number differs anywhere:

```
shapes_triples   7     (off)
shapes_triples   6     (on)
```

A triple count. Which also differs when somebody adds a message, a comment, a second target, or anything else at all.

## This is not a bug {#notabug}

Both engines involved are correct and the specification is clear.

`sh:deactivated` is a real feature with real uses — turning a rule off while you develop it, or writing a shape that exists only to be referenced by `sh:node` rather than run on its own. [SHACL 1.2](https://www.w3.org/TR/shacl12-core/) extends it, allowing a node expression rather than a plain boolean and allowing individual constraints to be deactivated. It is not going away and it should not.

The gap is **observability**. A verdict reports what the validation found; it does not report what the validation declined to do. That is a reasonable thing for a verdict not to carry — and it means the reader needs a different question, asked somewhere else.

## What to actually do {#do}

- **Ask the shapes graph directly.** One query, and it is cheap enough to run on every validation:

  ```sparql
  SELECT ?shape WHERE { ?shape sh:deactivated true }
  ```

  Zero rows is the answer you want. Anything else is a rule that is passing everything.

- **Treat a deactivated shape in a production shapes graph as a finding**, not a configuration. If it should not run, delete it; if it should run later, keep it somewhere that is not loaded. A switched-off rule sitting in the live file is a green tick waiting to happen.

- **Count the rules that ran, not just the results.** Zero results and zero rules executed look identical from the outside, which is the same shape of mistake as [a count that cannot see what it counted](/mechanics/what-the-count-sees) and [a pass over an empty selection](/mechanics/empty-pass). Three ways to get a meaningless `true`; one habit fixes all of them, which is to ask what was checked before believing what was found.

<p class="behind"><span class="behind-k">reported</span> The shape inventory could carry this — it already flags untargeted shapes for exactly the same reason. Raised with the console as a finding rather than written up here as a defect, because the engine's behaviour is correct and the question is what a read surface chooses to surface.</p>

## Measured {#measured}

One data graph, three releases, no versions, materialized under `rdfs`. Two shapes graphs identical but for a single `sh:deactivated true` triple.

| | shapes off | shapes on |
|---|---|---|
| verdict | **conforms** | violations |
| `conforms` | **`true`** | `false` |
| `focus_node_count` | **3** | **3** |
| `target_classes` | 1 | 1 |
| results | **0** | 3 |
| next step offered | **`pgrdf_checkpoint`** | — |
| `shapes_triples` | **7** | 6 |
| shape inventory | *identical* | *identical* |
| elapsed | 3.4 ms | 3.0 ms |

Three releases that break a stated rule, a verdict that says the graph conforms, and an invitation to freeze it. <span class="tag measured">measured</span>

The figure re-asks the file questions in your browser — how many releases, how many have a version, how many shapes are switched off, how big each shapes graph is. The verdicts are pgRDF's, and they match the specification.

---

<p class="pager"><a href="/mechanics/vacuous-verdict">← A verdict for the empty case</a> · <a href="/mechanics/">All the mechanics</a> · <a href="/mechanics/empty-pass">The pass that means nothing →</a></p>
