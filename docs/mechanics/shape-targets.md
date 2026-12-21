---
title: "The four ways a shape finds work"
description: "A SHACL shape does nothing until something puts nodes in front of it. There are four ways that happens, and they are not equally safe."
order: 6
outline: [2, 2]
---

# The four ways a shape finds work

<p class="page-q">How does a shape decide what to judge?</p>

A shape is inert. It describes a condition, and until something hands it nodes it has no opinion about anything. **Targets** are what hand it nodes, and SHACL has four of them.

| Target | Selects | Depends on reasoning |
|---|---|---|
| `sh:targetClass` | every node of that class | **yes** — class membership is an ontology question |
| `sh:targetNode` | the nodes you name, literally | no |
| `sh:targetSubjectsOf` | every subject of a given predicate | no |
| `sh:targetObjectsOf` | every object of a given predicate | no |

The first column is the only one most people ever use. The last column is why it is the dangerous one.

Here are all four over one graph, before and after a round of reasoning.

<WatchItTarget />

Three of them returned the same nodes both times. One went from selecting a
single node to selecting every node in the graph, and nobody edited it.

## Why targetClass behaves differently {#class}

`sh:targetNode ex:alice` selects alice. There is nothing to work out; the node was named.

`sh:targetSubjectsOf ex:worksOn` selects whoever appears on the left of a `worksOn` triple. Again no inference — it is a pattern match over triples that are present.

`sh:targetClass foaf:Person` selects every node that **is a** `foaf:Person`, and *is a* is exactly the relation reasoning computes. Before closure the answer may be empty; after closure it may be everybody. The shape did not change. Its reach did.

This is the mechanism behind [the pass that means nothing](/mechanics/empty-pass), and the reason [order is enforced](/mechanics/validate-after-reasoning).

## Why the vacuous guard only counts one of them {#guard}

The console's [VACUOUS verdict](/mechanics/vacuous-verdict) counts `sh:targetClass`, and a shape that is itself both an `rdfs:Class` and a `sh:NodeShape`. It declines to report vacuity at all if any other kind of target is present. [Exactly what it sees →](/mechanics/what-the-count-sees)

That now reads as a deliberate decision rather than an oversight. The other three select from triples that are either there or not — if they match nothing, that is a fact about your data rather than a fact about whether you remembered to reason. Counting them would produce a vacuity warning for shapes that are working exactly as intended.

The cost is that an empty `sh:targetObjectsOf` passes quietly. The benefit is that the warning means something when it fires.

### What that looks like in a real run {#real-run}

It is worth seeing, because the summary line reads like a contradiction until
you know what the number counts. Running the graph above against two shapes —
one `sh:targetNode`, one `sh:targetObjectsOf`, no class target anywhere:

```
VALIDATE      VIOLATIONS
focus         0 focus nodes · 0 target classes
note          3 result(s) — each names the failing path
```

Zero focus nodes, three results. Both are correct. The engine selected and
judged three nodes — Alice by name, Apollo and Zenith as objects of
`ex:worksOn` — and found a violation on each. The count beside them is not
*how many nodes were judged*; it is **how many nodes the class targets would
select**, and there were no class targets.

The accompanying field says so outright:

```json
{ "focus_node_count": 0, "target_classes": 0, "other_target_kinds": 2 }
```

`other_target_kinds: 2` is the flag that stops the vacuity guard firing. A zero
here with that flag set means *this question does not apply to this run* — not
*nothing happened*.

## A rule of thumb {#rule}

Use `sh:targetClass` when you mean *everything of this kind, including things that turn out to be of this kind*. Use the others when you mean *these, specifically*.

If you reach for `sh:targetNode` to make validation predictable, you have not made it safer — you have opted out of the thing that makes an ontology worth having.

The step-six moment in the figure is the whole argument for the other
direction. Alice and Bob were never typed `foaf:Person` by anyone. A round of
closure worked it out from one line of vocabulary, and a shape that had been
ignoring them began judging them — which is either exactly what you wanted, or
the reason [the order is enforced](/mechanics/validate-after-reasoning).

---

<p class="pager"><a href="/mechanics/vacuous-verdict">← A verdict for the empty case</a> · <a href="/mechanics/">All the mechanics</a></p>
