---
title: "The pass that means nothing"
description: "A SHACL run can report conformance because nothing matched the shape. The verdict and the coverage are different numbers."
order: 1
outline: [2, 2]
---

# The pass that means nothing

<p class="page-q">Why did it pass?</p>

A SHACL validator answers with `sh:conforms`. It is a boolean, it is the first thing every pipeline reads, and on its own it cannot tell apart two completely different situations: a graph that met its rules, and a graph that was never judged at all.

Here is the second one. The shape targets `foaf:Person`. The graph contains no `foaf:Person`. The run conforms.

<VacuousPass />

The left switch runs the reasoner: `ex:alice` is an `ex:Engineer`, every Engineer is a Person, so closure derives `ex:alice rdf:type foaf:Person` and the shape suddenly has something to target. **No data was added** — a fact that already followed from the graph was written down. The right switch gives alice the `foaf:name` the shape asks for.

## The number that tells them apart {#coverage}

Not the verdict. The count of nodes judged.

| | `sh:conforms` | nodes judged | what it actually says |
|---|---|---|---|
| no reasoning | `true` | 0 | nothing was examined |
| reasoning, no name | `false` | 1 | a direction, with a path and a type |
| reasoning, with name | `true` | 1 | a rule was met |

The first row and the last row carry the same verdict and mean opposite things. A validation report that gives you only the first column is not a weaker version of this table — it is a more dangerous artifact, because it reads as success in the one case where you have learned nothing.

::: tip THE HABIT
Read coverage before you read the verdict. If a shape judged nothing, it is not passing; it is absent.
:::

---

<p class="pager"><a href="/mechanics/">All the mechanics</a> · <a href="/mechanics/validate-after-reasoning">Why this is a reasoning problem →</a></p>
