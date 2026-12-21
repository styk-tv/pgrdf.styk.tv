---
title: "Two people, one email"
description: "One line in an ontology turns two person records into one identity. The graph conforms under rdfs and fails four times under owl-rl, with nobody having edited a row."
order: 23
outline: [2, 2]
---

# Two people, one email

<p class="claim measured">measured · pgRDF 0.6.44 · nine triples in, twenty-four out</p>

A. Smith approves purchases. Alice Smith audits them. Those are deliberately
different jobs — the entire value of the second one depends on it not being
done by the first.

They are two rows in a system, and they share an email address, which is the
sort of thing that happens when someone changes their name, or an import ran
twice, or a shared mailbox got used as a contact field. It is a duplicate to
tidy up on a quiet afternoon.

Somewhere else, in a file written years ago by someone who has left, the
ontology says `ex:email` is inverse-functional.

<WatchItMerge />

## What that one line means

An **inverse-functional property** is one whose value identifies its subject.
No two things may share it. It is the correct way to model an email address, a
passport number, an ISBN, an employee ID — and it is the right modelling
decision, made for the right reasons, by someone who never saw this data.

It is also, formally, a rule for concluding that two names refer to the same
thing. OWL 2 RL contains exactly that rule, and a reasoner that sees two
subjects sharing an inverse-functional value will conclude `owl:sameAs`
between them. It is not guessing. It is doing precisely what the ontology
asked for.

## Nine triples become twenty-four

Under the `rdfs` profile, nothing happens. Zero triples inferred, and the
graph **conforms**: two focus nodes, zero results, 4.5 ms, and the engine
offers the next step — `pgrdf_checkpoint`, freeze and lock. This graph is
ready to be sealed as correct, and under that profile it genuinely is.

Change one argument, re-run the same import, and `owl-rl` writes **15 inferred
triples**. Four of them are `owl:sameAs`, because the relation closes reflexive
and symmetric: `a1 sameAs a1`, `a1 sameAs a2`, `a2 sameAs a1`, `a2 sameAs a2`.
From that moment the two records are one identity, and every property of
either belongs to both.

Ask the graph what `ex:a1` holds now:

| | |
|---|---|
| `ex:email` | `a.smith@example.org` |
| `ex:name` | `"A. Smith"` |
| `ex:name` | `"Alice Smith"` |
| `ex:role` | `ex:approver` |
| `ex:role` | `ex:auditor` |

`ex:a1` is the approver **and** the auditor. Nobody granted that. No row says
it. It is a conclusion, and it is a correct one given what the graph was told.

## The shape that passed now fails four times

The shapes graph does not change. It says what it said before: a person has at
most one name and at most one role.

```turtle
ex:PersonShape a sh:NodeShape ;
  sh:targetClass ex:Person ;
  sh:property [ sh:path ex:name ; sh:maxCount 1 ] ;
  sh:property [ sh:path ex:role ; sh:maxCount 1 ] .
```

Same shape, same file, same two focus nodes. Four results, all
`MaxCountConstraintComponent`, *MaxCount(1) not satisfied* — on `ex:name` and
`ex:role`, for `ex:a1` and for `ex:a2`, because both now hold everything
either ever held.

<p class="behind"><span class="behind-k">measured</span> rdfs → <code>conforms</code>, 0 inferred, 2 focus nodes, 0 results, 4.474 ms. owl-rl → 15 inferred, <code>reason_ms</code> 0.274, <code>write_ms</code> 2.851, then <code>violations</code>, 2 focus nodes, 4 results, 2.162 ms. The <code>analyze_ms</code> on that materialize was a table-wide statistics refresh on a shared bench and is not a number to carry away.</p>

## Why this is the good outcome

It is worth being clear about what just happened, because the instinct is to
call it a bug in reasoning.

The *data* was wrong before any of this ran. Two identities with one email,
one of them approving what the other audits, is a real control failure that
existed in the source system the whole time. It was invisible because nothing
in the data said the two rows were connected.

Reasoning made it visible. Validation then refused to let it pass. The
sequence took **under ten milliseconds** and produced four results that each
name a focus node and a path. That is the mechanism working — a latent
inconsistency surfaced and blocked before anything downstream consumed it.

The failure mode is not that owl-rl found this. It is the version where
somebody runs `rdfs`, gets a clean verdict, checkpoints the graph, and ships
it. Both verdicts are honest. They answer different questions, and the
difference is one argument on one call.

## What to do about it

**Record the profile beside the verdict.** A verdict is only meaningful
against the entailment regime that produced it. `conforms` under `rdfs` and
`conforms` under `owl-rl` are different claims about the same bytes, and a
stored result that does not say which one it is cannot be reproduced. pgRDF
keeps the engine's materialization state with the verdict for exactly this
reason —
[the ordering of these two steps is itself enforced](/mechanics/validate-after-reasoning).

**Expect your ontology to act on data it never saw.** The `owl:InverseFunctionalProperty`
line was correct, well-intentioned and written far away. Identity rules are
the ones that travel furthest and surprise hardest, because they do not add
facts about one node — they merge nodes, and everything attached comes with
them.

**Treat an identity merge as an event, not a detail.** When `owl:sameAs`
appears in a materialized graph, the question is never only "are these the
same?" It is also "what did each of them hold, and is the union of those
things allowed?" Here the union held two roles that exist specifically to be
held apart.

**Do not fix it by weakening the shape.** `sh:maxCount 1` on a role is the
control. Raising it to 2 to make the verdict green would delete the finding
and keep the problem — a shape edited to accommodate a failure is
[a rule that no longer judges anything](/mechanics/the-shape-that-was-off).
Fix the email.

<p class="go"><a href="/mechanics/what-reasoning-added">What reasoning added, separated from what you wrote →</a> · <a href="/mechanics/one-word-two-thousand-rows">One word, two thousand rows →</a></p>
