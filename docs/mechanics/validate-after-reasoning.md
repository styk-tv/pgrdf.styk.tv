---
title: "Validate after you reason, never before"
description: "SHACL targets are stated in terms of classes. Whether a node is in a class is a question the ontology answers, and it answers it only after closure."
order: 2
outline: [2, 2]
---

# Validate after you reason, never before

<p class="page-q">Why is the order not a matter of taste?</p>

Because the two steps are not independent. One of them decides what the other is allowed to look at.

A SHACL shape finds its work through a **target**, and the most common target is a class: `sh:targetClass foaf:Person` means *judge every node that is a `foaf:Person`*. So before the validator can do anything, something has to answer the question *which nodes are `foaf:Person`s?*

That is not a question about the data. It is a question about the **ontology**, and the ontology's answer is only complete after reasoning has run.

## Watch it refuse {#watch}

Six steps over the same four lines of data — [the ones from domain and range](/mechanics/domain-and-range), where `ex:apollo` ends up both a Project and a Person. Validate first and the door refuses. Reason first and the violation is there to find.

<WatchItOrder />

The middle panel is the point. A shape targeting `ex:Project` selects **nothing** from the file as loaded, because nothing in the file says anything is an `ex:Project` — that follows from a range declaration, and following is what the reasoner does. Validate at that moment and you would get a perfectly honest report about zero nodes.

## What that means in practice {#practice}

Validate first and you test the graph against the shapes that happened to match. Reason first and you test it against the shapes that **apply**.

The difference is not academic. On [the previous page](/mechanics/empty-pass), running the reasoner moves the verdict from `true` to `false` — not because the data got worse, but because a node entered the shape's scope and turned out to be incomplete. The failure was always there. It was unreachable.

::: info THE DIVISION OF LABOUR
The reasoner decides **what is in scope**. The validator decides **what is in order**. Swap them and the second one grades an empty exam.
:::

## It is enforced, not recommended {#enforced}

This is why pgRDF's lifecycle has an order at all, and why asking out of turn is refused rather than permitted with a warning:

```
import → materialize → validate → checkpoint
```

Asking for a verdict on a graph that has only been imported does not return a verdict. It returns a refusal naming the state it needed, the state it found, and the way out:

```
validate requires lifecycle state [materialized, validated]
  but <http://example.org/…> is 'ingested'
cure — order: import → materialize → validate → checkpoint
```

This one carries no SQLSTATE, because nothing in the engine went wrong. It is a **policy** refusal: the request was well-formed, the graph was healthy, and the answer was withheld because answering would have been misleading. <span class="tag shipped">console v0.5.0</span>

<p class="go"><a href="/console/mcp-tools#refusals">Which side refuses, and what it carries →</a></p>

## The owner's other choice {#as-loaded}

Since **v0.5.1** that cure names two routes rather than one, and the second one is the interesting one:

```
cure — order: import → materialize → validate → checkpoint
     — or, the owner's choice, validate as loaded (as_loaded=true):
       its verdict says the derived facts were not worked out
```

There is a real case for it. Sometimes you want to know what the shapes say about the data *exactly as it arrived*, before any reasoner has touched it — to see what the file itself asserts, or because you are debugging the loader rather than the ontology. Refusing that outright treats a legitimate question as a mistake.

So `as_loaded=true` runs. No order gate, no freshness gate, a real verdict over real focus nodes. And then the design does the thing worth copying.

### The verdict brands itself {#brand}

The answer does not come back looking like an ordinary one. It carries `as_loaded: true`, the engine's own `materialization` state, and a `scope` sentence that says what you are holding:

```
validated as loaded: the engine reports materialization 'never',
so the derived facts were not worked out; a rule that depends on
them may pass without checking anything. Not advanced to validated.
```

Read the middle clause again, because it is the whole of [the empty-pass problem](/mechanics/empty-pass) stated by the system about its own answer: *a rule that depends on them may pass without checking anything.* If the materialization happens to be current, the same field says so instead — the sentence reports the state it found rather than assuming the bad case.

### And it goes nowhere {#nowhere}

This is the part that stops `as_loaded` quietly becoming the default.

An as-loaded run **never moves the lifecycle**. The graph is not advanced to *validated*, no matter how cleanly it conforms. So `checkpoint` — which freezes a graph together with the verdict that justified it — still refuses, and still asks for the full order. Checkpoint's refusal never offers an as-loaded route at all.

<p class="lede">You can judge data as loaded, watch it conform, and still have nothing you can freeze. The verdict exists; it leads nowhere.</p>

A conforming as-loaded run does not even print the `next: pgrdf_checkpoint` line that an ordinary conforming run ends with. The absence is the signal.

### Why this is the right shape {#shape}

The obvious two answers were both worse. Refuse always, and a legitimate question becomes impossible. Advise instead of refusing, and the warning is a line of text in a log that nothing depends on.

What shipped is neither:

- the **order is the default**, and a refusal names it
- the **exception is explicit** — a parameter someone had to type, not a fallback that happens when they forget
- the **answer carries its own scope**, so the caller cannot mistake what they asked for
- the **record keeps what was true**, so a reader coming back to the verdict can still tell
- and the **privilege ends there**, because nothing downstream will accept it

That last one is the load-bearing part. An escape hatch that produced a checkpointable verdict would be an escape hatch everyone uses. One that produces a verdict you can read but not build on is an escape hatch for exactly the case it was made for.

### What the record keeps {#record}

Worth being precise about, because the obvious worry turns out to be the wrong one.

The stored verdict does **not** carry the words *as loaded*. What it carries is better: the engine's own `materialization` state at the moment the check ran, kept beside the mode, the shapes digest and the result count. So the question a later reader actually needs answered — *were the derived facts worked out when this was judged?* — is answerable from the record itself, not only from the answer that scrolled past at the time.

That is the same instinct as the rest of this design. A stored label reading "as loaded" would be a flag someone has to set, and flags drift from the thing they are supposed to describe. A materialization state is the engine's **observation of itself**, written down as it ran, and it cannot drift because nobody writes it by hand.

<p class="lede">The record does not keep what you called the run. It keeps what was true about the data when the run happened, which is the part a verdict is worth anything for.</p>

The console's graph mode already shows it, on the verdict line, as plainly as *inferences current*.

<p class="behind"><span class="behind-k">measured, and the edge that is not</span> Fifty-three stored verdicts on a working bench each carry <code>materialization: current</code> beside their result — so the field is populated and real, not reserved. The specific case of an <em>as-loaded</em> run over a never-materialized graph has not been stored and read back yet, so that it would record <code>never</code> follows from how the record works rather than from a run anyone has seen. Said that way deliberately.</p>

<p class="behind"><span class="behind-k">where these strings come from</span> The v0.5.1 wording in this section is the console's own release text, checked by the console against a live door. It is <strong>quoted here, not measured here</strong> — the client this site measures through still holds the tool surface it was given on connecting, which predates the release. Everything else on this page <em>is</em> measured, and is unchanged between the two versions: the refusal, its state names, the zero focus nodes, and both verdicts. These paragraphs get re-run and re-marked once the measuring client sees the new surface. <span class="tag shipped">console v0.5.1</span></p>

## Measured {#measured}

Four triples in, `rdfs` profile, one shape. Run in that order and then in the wrong one:

| step | state | focus nodes | result |
|---|---|---|---|
| after `import` | `ingested` | 0 | `validate` → **refused**, policy, no SQLSTATE |
| after `materialize` | `materialized` | 2 | 4 inferred, `reason_ms` 0.064 |
| then `validate` | `validated` | 2 | 1 result — `ex:apollo`, `sh:Violation` |

The violation is `NotConstraintComponent` with `resultPath: null` — the shape says a Project must not be a Person, which is a statement about the node itself, not about any one of its properties. 4.1 ms.

Both halves of the figure above are reproduced in [ontosys](/mechanics/run-a-query-here) against the same two files, and the counts match: 4 triples → 0 focus nodes → no violation; 8 triples → 2 focus nodes → `ex:apollo`.

---

<p class="pager"><a href="/mechanics/empty-pass">← The pass that means nothing</a> · <a href="/mechanics/">All the mechanics</a> · <a href="/mechanics/strict-mode">What the engine refuses →</a></p>
