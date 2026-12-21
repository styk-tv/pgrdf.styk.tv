---
title: "The method is on screen"
description: "The diff panel prints how the diff was computed, including the granularity it cannot see past. Unprompted, in the panel, next to the answer."
order: 4
outline: [2, 2]
---

# The method is on screen

<p class="page-q">How was this difference computed?</p>

Comparing two RDF graphs is not subtraction. Blank nodes have no stable names, so "which triples are in A and not B" is undefined until you decide what makes two blank-node structures the same thing.

Every diff tool makes that decision. This one prints it — and, as it turns out, prints it in the engine's own words.

```
DIFFERENCE
A ↔ B
A        https://www.w3.org/ns/prov.ttl
B        https://www.w3.org/ns/prov-o.ttl
shared   960 triples in common
more     5 predicates or types not drawn

ground set difference + blank-node components
by RDFC-1.0 component digest; a change inside
a component reports the whole component
```

<figure class="shot">
  <a href="/console/5-1-diff.light.jpg" class="light-only" title="Full size"><img src="/console/5-1-diff.light.webp" alt="The diff view: two graphs compared, with a panel printing the comparison method and its granularity limit" width="960" height="542" loading="lazy" decoding="async"></a>
  <a href="/console/5-1-diff.dark.jpg" class="dark-only" title="Full size"><img src="/console/5-1-diff.dark.webp" alt="The diff view: two graphs compared, with a panel printing the comparison method and its granularity limit" width="960" height="542" loading="lazy" decoding="async"></a>
</figure>

## Who wrote that sentence {#whose}

Not the console. The method note is **pgRDF's own** — the engine returns it as the `method` field of its diff summary, and the console prints it **verbatim**.

That is worth getting right, because it changes what deserves the credit. The console did not describe the engine's algorithm in its own words, which would have been a translation and could have drifted from the truth at the next release. It passed the engine's own account of its own method straight through to the screen, unedited.

<p class="lede">A tool that paraphrases its backend's method will eventually paraphrase a method that has changed. A tool that forwards it cannot.</p>

So the praise here is for a decision about plumbing, not about prose: the engine was asked how it computed the answer, and its reply was put where the reader is.

## Three clauses doing three jobs {#three}

Read that method note again, because it is unusually dense for a string anybody chose to display.

**`ground set difference`** — for triples with no blank nodes, it is plain set arithmetic. Exact, and you can reason about it.

**`+ blank-node components by RDFC-1.0 component digest`** — for the rest, blank-node structures are grouped into components and each is identified by [the same canonical digest](/lld/what-a-digest-proves) the engine uses elsewhere. So two structurally identical structures with different labels compare equal, which is the only sane answer.

**`a change inside a component reports the whole component`** — and here is the limitation, stated in the same breath as the method.

That last clause is the one almost nobody ships. It tells you that the diff's resolution is the component, not the triple: change one leaf deep inside a blank-node structure and the whole structure is reported as different. You are not being shown a minimal change set, and you now know it.

<p class="lede">A tool that states its own granularity is telling you how far to trust the picture. A tool that doesn't is letting you assume the resolution is perfect, which it never is.</p>

## What it prints beside it {#beside}

The header line carries the same discipline:

```
A ↔ B · 24 predicates and 6 classes differ · blank-node structures differ · 5 more not drawn
```

`blank-node structures differ` is called out separately from the predicate and class counts — because it is a different kind of difference, computed a different way, and worth a different amount of your attention.

And `5 more not drawn`, again. [The same habit as every other view](/review/it-tells-you-what-it-hid).

On the stage itself each node carries its own delta, `+0 −7`, `+1 −3`, `+0 −52`, so the direction of each difference is readable without opening anything.

## The small thing that makes it usable {#swap}

One button: `SWAP`.

A diff is asymmetric and people read `+` and `−` in whichever direction they already had in their head. Rather than explaining which graph is the baseline, the panel lets you flip it in one click and see which reading matches your intent.

That is a good instinct generally: when an orientation is arbitrary and users will assume both, do not document the convention — make it reversible.

## Where I would push back {#pushback}

The method note is excellent content in a mediocre position. It sits at the bottom of the panel, in the same weight and the same colour as the field labels above it, so it reads as a footnote when it is the most load-bearing sentence on screen.

Nothing marks it as the engine's words either. A reader has no way to tell that this sentence comes from a different source than the labels around it, and therefore no way to know it is the authoritative account rather than the interface's summary of one.

Someone scanning this panel for the answer — `960 triples in common` — has no visual reason to read down to the clause that tells them the answer's resolution. The information is present and the hierarchy does not reflect how much it matters.

This is the same criticism as the shapes panel's, and it is the console's one consistent weakness: **it is excellent at including the right things and indifferent about ranking them.** Everything is on screen, almost nothing is weighted, and the reader is left to work out what deserves attention from content alone.

For an expert that is fine, and arguably preferable. For anyone else it means the most important sentence in a panel can be the one they are least likely to read.

---

<p class="pager"><a href="/review/coverage-in-the-chrome">← Coverage in the chrome</a> · <a href="/review/">The review</a> · <a href="/review/where-it-asks-a-lot">Where it asks a lot →</a></p>
