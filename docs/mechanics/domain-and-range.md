---
title: "Domain and range do not check anything"
description: "rdfs:domain and rdfs:range look like type constraints. They are inference rules, and the difference changes what an ontology is for."
order: 7
outline: [2, 2]
---

# Domain and range do not check anything

<p class="page-q">Surely this is where the type checking happens?</p>

No. And this is the single most common misreading in the field, made by people who have been writing RDF for years — because `rdfs:domain` and `rdfs:range` are spelled exactly like the type constraints every other data language has.

They are not constraints. They are **rules that produce facts**.

<DomainRange />

## What just happened {#happened}

The ontology said that `ex:worksOn` runs from an `ex:Employee` to an `ex:Project`. The data said bob works on apollo, and said nothing at all about what bob or apollo are.

A schema language would reject that row: bob is not an Employee.

RDFS **made bob an Employee**. Not because he qualified, and not because anyone checked — because that is what using the property means. Domain and range are statements about the predicate, and the reasoner reads them forwards.

::: info THE SENTENCE WORTH MEMORISING
`rdfs:domain` does not say *the subject must be an Employee*. It says *the subject is an Employee*. The reasoner believes you.
:::

## Why this is not a flaw {#not-a-flaw}

It is tempting to read this as RDFS being too permissive, and that reading leads people to try to patch it — adding types defensively, writing validation in application code, eventually abandoning the ontology as untrustworthy.

The behaviour is correct for what it is. An ontology describes **what is true about the world**, and from *bob works on apollo* together with *working on something makes you an Employee*, it genuinely follows that bob is an Employee. The inference is sound. It is simply not a check.

Turn on the second switch and the consequence becomes plain: declare bob a `foaf:Document` as well, and he is now a Document **and** an Employee, and nothing objects. RDFS has no vocabulary for saying those cannot both hold. Only an explicit `owl:disjointWith` could, and nobody wrote one.

**The silence is not agreement. It is the absence of a rule.**

## So where does the checking live {#checking}

In SHACL, and that division is the whole reason both exist.

| | asks | when it is silent, that means |
|---|---|---|
| **OWL / RDFS** | what else follows from this? | nothing further follows |
| **SHACL** | does this meet the rules we agreed? | it meets them |

Reasoning is generative and will never tell you that your data is wrong — it will only tell you what your data additionally implies, including implications you did not intend. Validation is judgemental and tells you nothing new about the world.

You need both, which is why [running them in order](/mechanics/validate-after-reasoning) is the whole game.

<p class="go"><a href="/mechanics/absence-is-not-denial">Why silence is not a no →</a></p>

---

<p class="pager"><a href="/mechanics/">All the mechanics</a> · <a href="/mechanics/what-reasoning-added">Facts you did not write →</a></p>
