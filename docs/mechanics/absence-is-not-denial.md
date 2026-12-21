---
title: "Absence is not denial"
description: "An RDF graph that does not say something is not saying it is false. The open world assumption decides what a reasoner is allowed to conclude from silence."
order: 8
outline: [2, 2]
---

# Absence is not denial

<p class="page-q">The graph does not say alice has an email. Does that mean she has none?</p>

No. It means the graph does not say.

Every database you have used before answers that question the other way. A row with no email has no email; a `SELECT` returning nothing means nothing matched and therefore nothing is there. That is the **closed world assumption**, and it is so deeply habitual that most people have never noticed they hold it.

RDF does not. An RDF graph is a set of things known to be true, and the absence of a statement is **the absence of information**, not the presence of a negative.

## The query that looks like a denial {#not-exists}

SPARQL will happily let you write what looks like *who has no email*, and the
rows it hands back look like an answer. Watch what one extra triple does to it.

<WatchItNotSay />

`FILTER NOT EXISTS` is the trap, because it reads like negation and behaves
like a report on the current document. The two queries in that figure are not
mirror images:

| Asking | Grows or shrinks as data arrives | What a row means |
|---|---|---|
| `?who foaf:mbox ?m` | only **grows** | this person has an address |
| `FILTER NOT EXISTS { ?who foaf:mbox ?m }` | can **shrink** | we have not been told about this person |

A result that can be withdrawn by an addition is not an entailment. It is a
snapshot — which is genuinely useful, as long as what you print beside it is
*not yet recorded* rather than *does not have one*.

## What follows from that {#follows}

A reasoner cannot conclude *alice has no email*, so it cannot conclude anything that depends on her having none. Ask a reasoner to find people with no email and it has nothing to work with — not because the query is hard, but because the question is not answerable from the data.

This is not a limitation somebody failed to fix. It is correct behaviour for a graph that may be **incomplete**, which every interesting graph is. Your data was merged from three systems, one of which was down; the fact that no email appears says as much about the merge as about alice.

::: info WHY THIS IS THE RIGHT DEFAULT FOR MERGED DATA
Under a closed world, adding a source can make a previously true conclusion false — you concluded *no email* and then an email arrived. Under an open world, adding facts never retracts a conclusion. That property is what makes it safe to combine graphs from parties who have never met.
:::

## And why SHACL has to exist {#why-shacl}

Here is the problem this creates, and it is a real one.

You frequently **do** need to say *every customer must have an email*, and you need to be told when one does not. Reasoning cannot do it: under an open world, a missing email is a thing not yet known rather than a thing that is wrong.

So SHACL steps outside the open world deliberately. `sh:minCount 1` means *in this graph, right now, as it stands, there must be at least one* — a judgement about the document rather than a claim about the world.

| | the question | silence means |
|---|---|---|
| **OWL / RDFS** | what else is true? | nothing further is known |
| **SHACL** | is this graph complete enough to use? | it is complete enough |

The two are answering different questions, and a system using only one of them is either unable to detect missing data or unable to merge anything safely.

## The practical consequence {#practical}

When a shape reports `sh:MinCountConstraintComponent`, you have learned that **this graph** does not state something. You have *not* learned that the fact is false.

Which is why that failure routes to [re-derive, then ask again](/mechanics/typed-refusal) rather than straight to a person. The fact may not be missing at all — it may be unstated, and one pass of closure away.

---

<p class="pager"><a href="/mechanics/domain-and-range">← Domain and range do not check</a> · <a href="/mechanics/">All the mechanics</a> · <a href="/mechanics/typed-refusal">Failure as a routing decision →</a></p>
