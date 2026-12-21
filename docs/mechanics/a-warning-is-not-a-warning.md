---
title: "A warning is not a warning"
description: "sh:severity sh:Warning records a severity and softens nothing. Under SHACL, conformance is about whether there were results at all — so a warning returns the same false a violation does."
order: 22
outline: [2, 2]
---

# A warning is not a warning

<p class="page-q">I marked that rule as a warning. Why did the pipeline stop?</p>

Because in SHACL the word does not mean what it means everywhere else in software.

A compiler warning lets the build through. A linter warning lets the commit through. Nearly every tool a developer touches uses *warning* to mean **noted, and not fatal** — so `sh:severity sh:Warning` reads like the obvious way to say *this rule is advice*.

It is not. It changes what the report says about a finding. It changes nothing about whether the graph conforms.

<WatchItWarn />

## What the spec actually says {#spec}

This is worth getting exactly right, because the intuition is strong and wrong.

In [**SHACL 1.0**](https://www.w3.org/TR/shacl/), the W3C Recommendation, `sh:conforms` is true *if and only if the validation did not produce any validation results* — full stop, regardless of their severity. The spec's own example report carries `sh:conforms false` with a single `sh:Warning` result in it. <span class="tag measured">spec</span>

In the current [**SHACL 1.2 Core**](https://www.w3.org/TR/shacl12-core/) draft, conformance is governed by a *conformance-disallow* set, and the **default set is all three**: `sh:Violation`, `sh:Warning`, `sh:Info`. So the default behaviour is unchanged. What 1.2 adds is the ability for a validator to narrow it — a report may declare `sh:conformanceDisallows sh:Violation`, and then warnings are reported without affecting conformance.

So an engine that returns `conforms: false` for a warnings-only report is **correct under both**, and pgRDF does.

<p class="behind"><span class="behind-k">where the wrong intuition comes from</span> The 2016 working drafts said the opposite — that validation was successful when the report held only informative or non-critical results. That wording did not survive into the Recommendation, but it circulated for years, and it matches what every other tool means by the word. Two good reasons to believe something that is not true.</p>

## What severity does do {#does}

It is not decorative. Every result carries its own `resultSeverity`, and the report distinguishes the cases perfectly:

| | focus node | path | severity |
|---|---|---|---|
| | `ex:r1` | `ex:owner` | `sh:Warning` |
| | `ex:r2` | `ex:owner` | `sh:Warning` |
| | `ex:r2` | `ex:version` | **`sh:Violation`** |

Three findings, two kinds, each labelled, each with the message its shape carried. Anything that reads the **results** can triage them, route them, count them, or ignore the warnings entirely — that is a decision the reader gets to make, with the information needed to make it.

<p class="lede">The severities are in the report. They are not in the verdict. Everything follows from that one sentence.</p>

## The boolean cannot tell them apart {#boolean}

Watch the two cases in the figure.

One release missing an owner — a single `sh:Warning` — gives `conforms: false`. Two releases, one also missing its version, giving two warnings **and** a real violation, gives `conforms: false`. The same bit, for two situations nobody would treat the same way.

This is [the same argument as the empty pass](/mechanics/empty-pass), arriving from the other direction. There, a `true` meant nothing because the shapes selected nothing. Here, a `false` means less than you think because it cannot say *how* false. In both cases the fix is identical and it is the site's oldest claim: **[read the report, not the boolean](/mechanics/watch-it-judge)**.

## And the lifecycle agrees with the spec {#lifecycle}

The last step of the figure is the practical consequence, and it is the one that actually costs you an afternoon.

A graph whose only finding is a warning does not become *validated*. It stays at *materialized*. So `checkpoint` refuses, with the same [policy refusal](/mechanics/validate-after-reasoning) and the same cure as any other out-of-order call:

```
checkpoint requires lifecycle state [validated]
  but <http://example.org/…> is 'materialized'
cure — order: import → materialize → validate → checkpoint
```

Marking a rule as a warning did not make it advisory. It made the report more informative about a thing that still stops everything.

## So what do you actually do {#do}

- **If a rule should not block, do not write it as a constraint that fails.** Severity is the wrong lever. Put advisory checks in a separate shapes graph and run them as a separate pass whose verdict nothing depends on.
- **If you want the distinction to matter at the gate, build the gate on the results.** Count results by `resultSeverity` and decide for yourself. The data is right there and it is exact.
- **Use severity for what it is good at** — telling a human, or an agent, how much to care about a finding it has already been handed.

## Measured {#measured}

One shapes graph with two property shapes, one of them `sh:severity sh:Warning`. Two data graphs, both materialized under `rdfs` first.

| data | focus nodes | results | severities | `conforms` |
|---|---|---|---|---|
| one release, no owner | 1 | **1** | 1 × `sh:Warning` | **`false`** |
| two releases, one with no version | 2 | **3** | 2 × `sh:Warning`, 1 × `sh:Violation` | **`false`** |

Then `checkpoint` on the first graph: **refused**, `policy: lifecycle ordering`, *requires [validated] but is 'materialized'*. The validate ran, produced one warning, and left the lifecycle where it was. 4.4 ms and 2.1 ms respectively. <span class="tag measured">measured</span>

The figure re-asks the **data** questions in your browser — how many releases, how many have an owner, how many rules were softened — since those are what a second engine can check. The verdicts are pgRDF's, and they agree with the specification.

---

<p class="pager"><a href="/mechanics/empty-pass">← The pass that means nothing</a> · <a href="/mechanics/">All the mechanics</a> · <a href="/mechanics/watch-it-judge">A report is a list of reasons →</a></p>
