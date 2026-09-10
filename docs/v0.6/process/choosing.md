---
title: Choosing a process — the decision guide
description: Pick the right pgRDF chain from two questions — what output you need (query, inference, validation, a frozen copy) and whether the graph fits your hardware for reasoning. A decision table mapping goal and graph size onto the four patterns.
---

# <span class="material-symbols-outlined icon-blue">fact_check</span>Choosing a process

> Two questions decide your chain: **what output do you need**, and
> **does the graph fit your hardware** for reasoning and validation.

## The two questions

1. **What is the output?**
   - Read the data → **Query**.
   - Read the data *plus what follows from it* → **Reason**, then Query.
   - A conformance verdict → **Validate**, after Reason if the shapes
     constrain entailed facts.
   - A frozen, verifiable copy to hand on → **Seal**, then **Unload**
     if it should leave the database.
2. **Does the graph fit your hardware for Reason and Validate?**
   - Yes → load it and run the chain on it directly.
   - No → load all of it, [carve](/v0.6/process/carve) the slice you
     need into its own graph, and run Reason and Validate on the slice.

## Decision table

| Your goal | Graph fits your hardware | Graph too big to reason over |
|---|---|---|
| **Query only** | [Load → Query](/v0.6/process/pattern-load-query) | [Load → Query](/v0.6/process/pattern-load-query) — Query isn't bound by the one-session limit |
| **Inferred query** | [Load → Reason → Query](/v0.6/process/pattern-reason) | [Ingest → Carve → Reason](/v0.6/process/pattern-carve) |
| **Validation gate** | [Load → Validate → Query](/v0.6/process/pattern-validate) | [Ingest → Carve → Reason](/v0.6/process/pattern-carve), then validate the slice |
| **Reason + validate** | [Load → Validate → Query](/v0.6/process/pattern-validate), with its Reason step | [Ingest → Carve → Reason](/v0.6/process/pattern-carve), then validate the slice |
| **Publish a frozen copy** | Any of the above, then [Seal](/v0.6/process/seal) and [Unload](/v0.6/process/unload) | The same, on the slice |

## The one rule that drives it

[Import](/v0.6/process/import) scales to the complete
[8.2-billion-triple Wikidata dump](/v0.6/scale/).
[Reason](/v0.6/process/reason) and [Validate](/v0.6/process/validate)
run in one session over one graph, and that graph has to fit your
hardware. So:

> **Query at any scale. Reason and validate at *your* scale** — carve
> a slice when the source is bigger than one session can hold.

## See also

- [Building a chain](/v0.6/process/building-a-chain) — the design method once you've chosen.
- [Overview](/v0.6/process/) — the seven verbs and how each one scales.
