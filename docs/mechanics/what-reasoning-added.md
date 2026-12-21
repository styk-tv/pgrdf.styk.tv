---
title: "Facts you did not write"
description: "Reasoning adds facts to a graph. The useful question is not how many, but which ones — and from what."
order: 2
outline: [2, 2]
---

# Facts you did not write

<p class="page-q">What did the reasoner actually do?</p>

Materialization has a reputation for being opaque: you run it, the triple count goes up, and you take the rest on faith. That reputation is earned by tools that report a number and nothing else.

The count is the least interesting thing about a closure. Here are five asserted facts and the profiles that read them.

<MaterializerDiff />

## Reading it {#reading}

Switch between the profiles and watch what appears.

**RDFS** derives three facts from pure type reasoning. Alice is an Engineer, Engineers are Persons, so alice is a Person. Persons are Agents, so alice is an Agent too. And because subclass is transitive, `ex:Engineer rdfs:subClassOf foaf:Agent` is now written down rather than walked at query time.

**OWL 2 RL** adds two more that RDFS cannot reach, because they are about properties rather than types. `ex:staffedBy` is declared the inverse of `ex:worksOn`, so one assertion answers the question from both ends. `ex:knows` is symmetric, so the return direction no longer has to be remembered by whoever loads the data.

## Closure feeds on itself {#chained}

Select the second derived row — `ex:alice rdf:type foaf:Agent`. Its sources light up, and one of them is **another derived fact**, not an asserted one.

That is what closure means. The reasoner applies its rules, writes what it finds, then applies the rules again to a graph that now includes its own output, and repeats until a pass produces nothing new. It is a fixpoint, not a single sweep, which is why a shallow hierarchy can still yield facts several steps away from anything you wrote.

::: info WHY DIFF, AND NOT A COUNT
`graph_diff` compares a graph against itself across the act of reasoning, and `graph_diff_summary` groups the difference by predicate. You get the shape of the closure — which predicates grew, and by how much — rather than a single number that tells you nothing about whether the result is what you intended.
:::

## What this is for {#use}

Three things, in rising order of usefulness.

**Auditing an ontology.** If a profile derives facts you did not expect, the ontology says something you did not mean. Closure is the fastest way to find out what you actually wrote, as opposed to what you thought you wrote.

**Giving shapes something to judge.** As the [previous page](/mechanics/empty-pass) shows, a shape can only judge nodes that are in its target class, and class membership is a reasoning question.

**Answering queries you did not index for.** A derived triple is an ordinary triple. It is stored, it is queryable, and nothing downstream has to know it was inferred.

---

<p class="pager"><a href="/mechanics/empty-pass">← The pass that means nothing</a> · <a href="/mechanics/">All the mechanics</a> · <a href="/mechanics/typed-refusal">Failure as a routing decision →</a></p>
