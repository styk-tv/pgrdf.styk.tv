---
title: "The stable surface"
description: "What an engine can do used to be answered by probing for function names — which proves a function exists and can never prove a behaviour changed. pgRDF makes it a query."
order: 9
outline: [2, 2]
---

# The stable surface

<p class="page-q">How do I know what this engine can do?</p>

You ask it.

```sql
SELECT * FROM pgrdf.surface();
```

That sounds unremarkable until you consider the alternative, which is what everybody did before: probe for a function name and infer a capability from whether it resolves.

## Why probing fails, measured {#probing}

A name probe establishes that **a function exists**. It can never establish **that a behaviour changed**.

pgRDF's notes record what that cost, twice, on real consumers:

- one kept working around a defect **for days after the fix shipped**, because nothing about the function's existence had changed and nothing told it the behaviour had
- another's weaker digest **outlived its need by two releases**, for the same reason

Neither was carelessness. Both are what you get when the only question you can ask is *does this name resolve*, and the thing you need to know is *does this do the right thing now*.

<p class="lede">Capability detection by name probe is a measurement of the wrong quantity, carried out diligently.</p>

## What membership actually means {#membership}

Surface membership needs **both** predicates, and the reason for the second one is measured rather than theoretical:

- **extension ownership** — `pg_depend` deptype `'e'`
- **and** the `pgrdf` namespace

Ownership alone is not enough, because under the test harness the test functions are extension-owned too, in their own schema. Namespace alone is not enough either, because the `pgrdf` schema is writable and test helpers legitimately live beside the extension.

Either predicate on its own admits things that are not the surface. Both together is the definition.

## Three classes, and an honest one {#classes}

The classification is **authored judgment** — reviewed, not derived — and it has three values:

| class | count | promise |
|---|---|---|
| `stable` | 67 | a removal or signature change is a breaking release |
| `internal` | 22 | reachable, but not API; no compatibility promise |
| `spike` | 4 | neither |

The `internal` class is the one that makes this useful. Every extension has functions that are callable and not contract. Most leave you to guess which, so every caller guesses differently and some of them guess wrong, and then a patch release breaks somebody who was never promised anything.

Naming them costs nothing and removes the whole class of argument.

## The two guards worth copying {#guards}

**The manifest is compiled into the binary.** It ships in-crate and is `include_str!`-ed, so the `.so` **cannot disagree with its own manifest**. Not "should not" — cannot. There is no deployment in which a binary serves one surface while a file beside it describes another, because there is no file beside it.

**Completeness is enforced in both directions by a test.** The suite diffs the manifest against `pg_proc`'s extension-owned rows:

- an export with no classification **fails the suite**
- a manifest row for something that no longer exists **also fails the suite**

So the surface cannot drift. A new function without a class is a failing build, and a deleted function with a leftover row is a failing build. The classification cannot quietly rot into fiction, which is the ordinary fate of a hand-maintained list of anything.

<p class="lede">The difference between a manifest and documentation is that a manifest fails the build when it becomes untrue.</p>

## What it is still not {#not}

It is a surface, not a semantics. `stable` promises that a function will still be there with that signature; it does not promise that every behaviour is frozen, and a bug fix that changes a result is still a bug fix.

Which is why the surface is one answer and [the version triple](/console/) is another: the surface says *what you can call*, and an engine whose version, build id and extension version all agree says *and this is which build you are calling it on*. Neither substitutes for the other, and a measurement citing only one of them is citing half a fact.

---

<p class="pager"><a href="/lld/counting-without-waiting">← Counting without waiting</a> · <a href="/lld/">How it is built</a> · <a href="/mechanics/">The mechanics →</a></p>
