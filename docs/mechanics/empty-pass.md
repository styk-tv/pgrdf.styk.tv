---
title: "The pass that means nothing"
description: "A SHACL run can report conformance because nothing matched the shape. The verdict and the coverage are different numbers."
order: 1
outline: [2, 2]
---

# The pass that means nothing

<p class="page-q">Why did it pass?</p>

A SHACL validator answers with `sh:conforms`. It is a boolean, it is the first thing every pipeline reads, and on its own it cannot distinguish between two completely different situations: a graph that met its rules, and a graph that was never judged at all.

Here is the second situation. The shape targets `foaf:Person`. The graph contains no `foaf:Person`. The run conforms.

<VacuousPass />

## What the switches do {#switches}

The left switch runs the reasoner. `ex:alice` is declared an `ex:Engineer`, and the ontology says every Engineer is a Person — so closure derives `ex:alice rdf:type foaf:Person`, and the shape suddenly has something to target. **No data was added.** A fact that already followed from the graph was written down.

The right switch gives alice the `foaf:name` the shape asks for.

Work through all three reachable states and the point arrives on its own: the first state and the last state both report `"conforms": true`, and they mean opposite things.

## The number that tells them apart {#coverage}

Not the verdict. The count of nodes judged.

| | `sh:conforms` | nodes judged | what it actually says |
|---|---|---|---|
| no reasoning | `true` | 0 | nothing was examined |
| reasoning, no name | `false` | 1 | a direction, with a path and a type |
| reasoning, with name | `true` | 1 | a rule was met |

A validation report that carries only the first column is not a weaker version of this table — it is a different and much more dangerous artifact, because it reads as success in the one case where you have learned nothing.

::: tip THE HABIT WORTH FORMING
Read coverage before you read the verdict. If a shape judged nothing, it is not passing; it is absent. Ask whether its target class exists in the graph at all, and whether reasoning would put something there.
:::

## Two kinds of vacuity, and only one is caught for you {#strict}

pgRDF does not leave all of this to your vigilance. `validate` runs with `strict => true` by default, and in that mode it **refuses to return a verdict that would be meaningless** — rather than returning one and hoping you read the small print.

What strict mode catches is the grosser case: a **shapes graph that declares no targets at all**, including the wrong or empty shapes graph id that would otherwise report exactly the same `conforms: true` as a clean run. You get a refusal naming the problem and its cure, not a tick. <span class="tag shipped">shipped</span>

```sql
SELECT pgrdf.validate(pgrdf.graph_id('http://example.org/data'), 999);
-- ERROR:  validate: shapes graph 999 declares no SHACL target (0 triples).
--         Nothing would be selected, so a verdict would be vacuous …
```

What strict mode cannot catch is the case in the figure above. There, the shapes graph *does* declare a target — `sh:targetClass foaf:Person` is right there — and the shape is perfectly well formed. It simply matched nothing, because nothing in the graph is a `foaf:Person` **yet**. That is not a malformed request, so there is nothing for the engine to refuse; it is a true statement about an empty intersection.

Which is the whole argument for running the two steps in order. A declared target that matches zero nodes is indistinguishable from a satisfied one if you read only the boolean — so the defence is not a stricter validator, it is materializing first and then reading coverage.

## A layer above can refuse to let it count {#vacuous-verdict}

::: warning WHICH LAYER YOU ARE ON
Everything above is the extension, and is what you get from psql. What follows is the **pgRDF console**, a separate program that calls the same engine. Validating from SQL you will never see the verdict described here. <span class="tag gated">console v0.5.0 — release pending</span>
:::

The console's `pgrdf_validate` does not take the engine's boolean as the last word. It runs **its own count** — the distinct subjects in the data graph whose `rdf:type` is a class that some shape names with `sh:targetClass` — and returns that alongside the verdict. It is the coverage number from the table above, computed rather than left to the reader.

When the engine says conforms, **and** that count is zero, **and** the shapes graph declares no other kind of target at all, the console calls the run **VACUOUS** rather than passing. It attaches a warning in those words: conforms, with zero focus nodes, so nothing was checked.

And then it does the thing that makes this more than a label:

::: tip NO CHECKPOINT EVER RESTS ON IT
Through the console's tools, a run it calls VACUOUS is **never advanced to validated** — and `checkpoint` refuses unless the graph is validated and its materialization is still current. So no checkpoint can rest on a vacuous run, and `admit` stops at one rather than carrying on: *the shapes never saw this data; nothing to admit.*

The protection is not that the boolean changes. The engine's `conforms: true` is passed through verbatim; the console sets the verdict beside it. **A pipeline that read only the boolean would still be refused at the next step** — which is the stronger guarantee, because it does not depend on anyone reading carefully.
:::

Four things that sentence does not say, each of which matters more than it looks:

1. **It is exactly as wide as VACUOUS is.** A run that is empty for `sh:targetNode`, `sh:targetSubjectsOf` or `sh:targetObjectsOf` targets reads as conforming, *is* advanced to validated, and **can** be checkpointed. The guarantee covers the verdict, not vacuity in general — see [the limits below](#vacuous-limits).
2. **Validated is the console's record**, a ledger it keeps in the same database, not a fact the engine holds. A pipeline calling the engine's lock directly from SQL never meets this guard at all.
3. **A vacuous run does not clear an earlier pass.** Validate against shapes A and conform; validate against shapes B and get VACUOUS; the graph is still validated on A's run and a checkpoint may follow. Nothing is laundered, because the checkpoint records *which* validation it rests on — shapes graph, verdict, focus count, time — so what is frozen names A's run and not B's.
4. **That record is the real mechanism.** Freezing a graph does not assert that it is good. It asserts which judgment it was good against, and keeps the receipt beside the engine's own manifest.

So in the console the two defences sit either side of the problem. The ordering refusal stops a premature validation before it happens; `pgrdf_validate` names it VACUOUS, for `sh:targetClass` targets, if it happens anyway.

### Where that check stops {#vacuous-limits}

It is worth knowing what the count does not see, because a guard you trust further than it reaches is worse than none.

- **Only `sh:targetClass` is counted.** If the shapes graph declares *any* `sh:targetNode`, `sh:targetSubjectsOf` or `sh:targetObjectsOf`, VACUOUS is never reported — even when those targets match nothing. The check errs deliberately towards not crying vacuous.
- **Implicit class targets** — a shape that is itself a class — are not counted either.

Neither limit makes the guard dishonest; both make it narrower than its name suggests. The habit at the top of this page is still the one that generalises: read coverage, then read the verdict.

<p class="go"><a href="/console/mcp-tools#refusals">How a refusal says which side declined →</a> · <a href="/console/mcp-tools#writes">pgrdf_validate in the tool list →</a></p>

## Why this is a reasoning problem, not a SHACL problem {#alignment}

SHACL targets are stated in terms of classes and paths. Whether a node belongs to a class is a question the ontology answers, and the ontology's answer is only complete after closure. Validating before reasoning therefore tests a graph against the shapes that happened to match, not against the shapes that apply.

This is why the two have to run in that order, and why pgRDF treats materialize and validate as neighbouring steps rather than independent features. The reasoner decides what is in scope. The validator decides what is in order.

---

<p class="pager"><a href="/mechanics/">All the mechanics</a> · <a href="/mechanics/what-reasoning-added">Facts you did not write →</a></p>
