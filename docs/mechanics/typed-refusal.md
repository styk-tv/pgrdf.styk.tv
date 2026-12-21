---
title: "Failure as a routing decision"
description: "Every SHACL result carries the type of what went wrong. That makes handling a CASE statement rather than a reading exercise."
order: 3
outline: [2, 2]
---

# Failure as a routing decision

<p class="page-q">Something failed. What do I do about it?</p>

A conforming graph is silent. A failing one speaks, and it speaks in a structure rather than a sentence. Every validation result arrives already knowing four things about itself:

```json
{"focusNode":  "ex:bob",                      ← where
 "resultPath": "ex:age",                      ← which way
 "sourceConstraintComponent":
     "sh:DatatypeConstraintComponent",        ← what kind of wrong
 "value":      "forty"}                       ← the evidence
```

The third field is the one that changes how you work. The constraint component is a **type**, drawn from a closed set, and each type implies a different next move. You do not read the report. You dispatch on it.

<TypedRefusal />

## Four kinds of next move {#lanes}

The colour carries the argument. Teal means code can handle it. Accent means the reasoner handles it. Red means a person has to.

**Repair in place.** Duplicates and values outside an agreed vocabulary. The graph is wrong in a way the graph can fix, and `duplicate_report` names what `dedup_graph` would remove before it removes it.

**Re-derive, then ask again.** Missing values and unmet class constraints. These are the results most likely not to be errors at all. Before treating "required and absent" as a defect, ask whether closure would supply it — the figure's own `sh:MinCount` case is satisfied by an inverse property, which is exactly the kind of fact a loader never writes.

**Fix where it enters.** Datatype failures. Repairing these in the graph hides where they came from, and the next batch brings them straight back. The failure is pointing upstream, past the graph, at whatever admitted the value.

**Escalate.** Mutual exclusions. Two things are true that cannot both be, which usually means two sources disagree about the world. There is no handler, and that is the finding.

## Why the type has to travel in the row {#why-typed}

Because the alternative is parsing prose.

A system that renders a failure into a human sentence and expects the next stage to recover its meaning has thrown away structure it already had, and every downstream consumer pays for it with a regular expression that breaks on the next wording change. A typed result needs none of that: group by the component, route by the component, alert on the kinds that matter and absorb the rest.

The same discipline runs through the engine itself. A budget about to be exceeded refuses by name, with a cure, rather than quietly returning a worse answer — and a refusal that comes from the database carries an SQLSTATE besides. That contract holds on the paths that carry it today and is being pushed outward through the rest of the surface one call site at a time. <span class="tag gated">gated</span>

## What this means for an agent {#agents}

This is the part that matters most to a caller that has never read the manual.

An agent cannot act on "validation failed". It can act on `sh:MinCountConstraintComponent` at `ex:staffedBy` on `ex:apollo`, because that names a condition, a location and — through the table above — a next move. A refusal it can parse is a refusal it can recover from, and recovery rather than conformance is what lets automated work continue without a person in the loop.

::: warning WHERE IT STOPS
SHACL Core is complete: 98 of 98 W3C tests pass in all three validation modes, on the `sh:conforms` verdict. <span class="tag measured">measured</span> Constraints written in SPARQL are not: 10 of 23 gated, 13 measured against open issues. Naming which is which is the same discipline as typing the failures.
:::

---

<p class="pager"><a href="/mechanics/what-reasoning-added">← Facts you did not write</a> · <a href="/mechanics/">All the mechanics</a></p>
