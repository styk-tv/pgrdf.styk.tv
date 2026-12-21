---
title: "Domain and range do not check anything"
description: "rdfs:domain and rdfs:range look like type constraints. They are inference rules — point one at data that breaks it and it does not object, it writes the consequence into the graph."
order: 7
outline: [2, 2]
---

# Domain and range do not check anything

<p class="page-q">Surely this is where the type checking happens?</p>

No. And this is the single most common misreading in the field, made by people
who have been writing RDF for years — because `rdfs:domain` and `rdfs:range`
are spelled exactly like the type constraints every other data language has.

They are not constraints. They are **rules that produce facts**. The
difference only becomes visible when you give one some data it does not fit.

<WatchItConclude />

## What just happened {#happened}

Four lines went in. Two declared that `ex:worksOn` runs from a `foaf:Person`
to an `ex:Project`. Two were data, and one of those was wrong: a project works
on a project.

A schema language rejects that row. RDFS **concluded that the project is a
person**, and wrote it down beside the three true conclusions.

::: info THE SENTENCE WORTH MEMORISING
`rdfs:domain` does not say *the subject must be a Person*. It says *the
subject is a Person*. The reasoner believes you.
:::

<p class="behind"><span class="behind-k">measured</span> Those four lines imported and materialized with <code>profile: rdfs</code> on 2026-12-21: <b>4 base triples, 4 inferred</b>, in 0.07 ms of reasoning. The published <code>dr.r1.nt</code> is that result. <span class="tag measured">measured</span></p>

## Nothing marks the bad one {#indistinguishable}

This is the part that costs people time.

After reasoning, `ex:apollo` is a `foaf:Person` **and** an `ex:Project`. Both
assertions sit in the graph in the same form. Neither carries a confidence, a
provenance note, or any flag saying *this one came from a line somebody should
look at*. An inferred triple carries no doubt, because the reasoner had none —
it applied a rule you gave it to a fact you gave it, and the result follows.

RDFS also has no vocabulary for saying a Person and a Project cannot be the
same thing. Only an explicit `owl:disjointWith` could, and nobody wrote one.

<p class="lede">The silence is not agreement. It is the absence of a rule.</p>

## Why this is not a flaw {#not-a-flaw}

It is tempting to read this as RDFS being too permissive, and that reading
leads people to patch around it — adding types defensively, writing validation
in application code, eventually abandoning the ontology as untrustworthy.

The behaviour is correct for what it is. An ontology describes **what is true
about the world**, and from *apollo works on zenith* together with *working on
something makes you a Person*, it genuinely follows that apollo is a Person.
The inference is sound. It is simply not a check, and a sound inference from a
false premise is exactly as sound as any other.

## So where does the checking live {#checking}

In SHACL, and that division is the whole reason both exist.

| | asks | when it is silent, that means |
|---|---|---|
| **OWL / RDFS** | what else follows from this? | nothing further follows |
| **SHACL** | does this meet the rules we agreed? | it meets them |

Run a shape over the same graph after reasoning — one that says a Project must
not also be a Person — and the thing RDFS manufactured is found immediately:

```text
VALIDATE      VIOLATIONS
focus         2 focus nodes · 1 target class
result        focusNode      ex:apollo
              sourceShape    ex:ProjectIsNotAPerson
              component      sh:NotConstraintComponent
              severity       sh:Violation
              resultPath     (none — a constraint on the node itself)
```

<p class="behind"><span class="behind-k">measured</span> Validated against that shapes graph on 2026-12-21, after the rdfs materialization above: <code>conforms: false</code>, one result, in 4.1 ms. <span class="tag measured">measured</span></p>

Two things in that report are worth reading twice. `resultPath` is empty,
because the constraint is about the node and not about one of its properties —
not every finding has a path. And the component is a **name from a closed
set**, which is what makes the report [something to route on rather than
read](/mechanics/typed-refusal).

Reasoning is generative and will never tell you your data is wrong — only what
it additionally implies, including implications you did not intend. Validation
is judgemental and tells you nothing new about the world.

You need both, which is why [running them in that
order](/mechanics/validate-after-reasoning) is the whole game. Validate first
and the violation is not there yet to find: the triple that breaks the shape
is one the reasoner has not written.

<p class="go"><a href="/mechanics/absence-is-not-denial">Why silence is not a no →</a> · <a href="/mechanics/validate-after-reasoning">Why the order is not a preference →</a></p>

---

<p class="pager"><a href="/mechanics/">All the mechanics</a> · <a href="/mechanics/what-reasoning-added">Facts you did not write →</a></p>
