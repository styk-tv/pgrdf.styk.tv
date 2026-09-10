---
title: Processes & flows — the operating model
description: pgRDF's operating model as seven composable verbs — Import, Seal, Carve, Reason, Validate, Query, Unload — chained with arrows. Import scales with the machine; Reason and Validate run over one graph that has to fit your hardware. The verb reference, four worked patterns, and how to build your own chain.
---

# <span class="material-symbols-outlined icon-blue">account_tree</span>Processes & flows

> pgRDF's operating model is a set of **composable verbs** you chain
> with arrows. Each verb is one or two SQL function calls. This section
> is the verb reference, four worked patterns, and a method for
> building your own chain.

## The verbs

| Verb | What it does | Functions |
|---|---|---|
| [**Import**](/v0.6/process/import) | Load RDF into a graph. | `load_turtle`, `load_turtle_staged_run`, `parse_turtle`, `parse_trig`, `parse_nquads` |
| [**Seal**](/v0.6/process/seal) | Freeze a graph against writes and record its fingerprint. | `lock_graph`, `graph_digest`, `graph_manifest` |
| [**Carve**](/v0.6/process/carve) | Copy a right-sized slice of a graph into a new graph. | `carve_graph` |
| [**Reason**](/v0.6/process/reason) | Work out what follows from the data (OWL 2 RL or RDFS) and store it beside the asserted triples. | `materialize` |
| [**Validate**](/v0.6/process/validate) | Check a graph against SHACL shapes and get a report. | `validate` |
| [**Query**](/v0.6/process/query) | Read and update with SPARQL 1.1. | `sparql`, `construct`, `describe` |
| [**Unload**](/v0.6/process/unload) | Package a graph as verifiable files, then remove it. | `export_graph`, `graph_manifest`, `drop_graph` |

All seven are available. When a chain uses every verb, they run in
this order:

```
Import ─▶ Seal ─▶ Carve ─▶ Reason ─▶ Validate ─▶ Query ─▶ Unload
```

Most chains use three or four of them. Load → Query on its own is a
complete process.

## How each verb scales

| Kind | Verbs | Behaviour |
|---|---|---|
| **Parallel** | Import | The [staged loader](/v0.6/storage/staged-loader) spreads the work across background workers, so more cores load faster. It ingested the complete 8.2-billion-triple Wikidata dump into one instance ([Scale & benchmarks](/v0.6/scale/)). |
| **One graph, one session** | Reason, Validate | Runs in a single database session over one graph. That graph has to fit your hardware. |
| **Per query** | Query | Planned and run like any other SQL statement, using the indexes. |
| **Graph operations** | Seal, Carve, Unload | Single function calls that lock, fingerprint, copy, export or remove a graph. |

This is the constraint that shapes every chain: **ingest is parallel,
reasoning is not.** When the source is larger than one session can
reason over, load all of it, [carve](/v0.6/process/carve) the slice
you need into its own graph, and reason over the slice.

## The patterns

Four worked chains cover almost every process. Pick one with
[Choosing a process](/v0.6/process/choosing):

<div class="icon-bullets">

- <span class="material-symbols-outlined">search</span> [**Load → Query**](/v0.6/process/pattern-load-query) — the simplest chain: load RDF and query it.
- <span class="material-symbols-outlined">psychology</span> [**Load → Reason → Query**](/v0.6/process/pattern-reason) — materialize what follows from the data, then query it.
- <span class="material-symbols-outlined">verified</span> [**Load → Validate → Query**](/v0.6/process/pattern-validate) — a SHACL conformance gate.
- <span class="material-symbols-outlined">hub</span> [**Ingest → Carve → Reason**](/v0.6/process/pattern-carve) — carve a slice of a large source and reason over the slice.

</div>

## Build your own

- [**Building a chain**](/v0.6/process/building-a-chain) — the method: start from the output, work backwards to the verbs you need, decide whether to carve, and decide what to keep.
- [**Choosing a process**](/v0.6/process/choosing) — a decision table from goal and graph size to a pattern.

## See also

<div class="icon-bullets">

- <span class="material-symbols-outlined">query_stats</span> [**Scale & benchmarks**](/v0.6/scale/) — the ingest numbers these chains build on.
- <span class="material-symbols-outlined">storage</span> [**Managing graphs**](/v0.6/graphs/) — create, inventory, carve, lock and drop graphs.
- <span class="material-symbols-outlined">description</span> [**Identity and export**](/v0.6/identity/) — digests, canonical export and manifests.
- <span class="material-symbols-outlined">layers_clear</span> [**The four pillars**](/v0.6/pillars) — the engines the verbs map onto.

</div>
