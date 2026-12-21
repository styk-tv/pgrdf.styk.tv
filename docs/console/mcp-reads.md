---
title: "What you can learn without touching anything"
description: "The eight read tools on the pgRDF MCP surface, and what each one is actually for — including a fingerprint comparison where two identical graphs have different byte digests."
order: 14
outline: [2, 2]
---

# What you can learn without touching anything

<p class="page-q">How much can an agent find out before it changes a thing?</p>

Eight of the [twenty-two tools](/console/mcp-tools) change nothing. That is not
a small corner of the surface — it is most of what a careful agent does, because
every write on this door is cheaper to get right than to undo.

| Tool | What comes back |
|---|---|
| `pgrdf_status` | the engine's identity, the stable-surface count, global stats |
| `pgrdf_graphs` | the inventory — asserted and inferred counts, locks, materialization freshness |
| `pgrdf_profile` | a census of **one** graph: cardinality, integrity, predicate and class histograms |
| `pgrdf_shapes` | the SHACL surface of a shapes graph — what it targets, what it judges |
| `pgrdf_query` | SPARQL `SELECT`, `ASK`, `CONSTRUCT`, `DESCRIBE` |
| `pgrdf_explain` | the algebra, and the SQL the engine would run |
| `pgrdf_export` | canonical N-Triples, asserted only, with its own digests |
| `pgrdf_fingerprint` | graph identity — one graph's digests, or a verdict between two |

Four of them are worth more than a table row.

## `pgrdf_query` — and what it refuses {#query}

It takes `SELECT`, `ASK`, `CONSTRUCT` and `DESCRIBE`, and it refuses an
`UPDATE` string outright. That refusal is not pedantry about tool naming: a
read tool that could be talked into writing is not a read tool, and an agent
that holds "query cannot change anything" as an invariant can plan against it.

A query with no `GRAPH` clause runs against the union of every graph. Worth
knowing before you read a count as being about the graph you had in mind.

The part most worth using is `complete=true`. By default a truncated answer
comes back as an answer with a warning attached; with `complete=true` the same
situation is a typed refusal (`54000`) instead. **A partial result can then
never be mistaken for a whole one**, which matters most for exactly the queries
whose results feed a decision rather than a human's eyes.

Completeness is reported per call, from the engine's own session-local
statistics, so it is not a guess assembled afterwards.

## `pgrdf_explain` — the cost you have not paid yet {#explain}

It runs nothing. It returns the parsed algebra and the SQL the engine *would*
execute. [Where SPARQL becomes SQL](/mechanics/sparql-becomes-sql) is the long
version; the short version is that this is how you find out what a query means
before you spend anything on it.

One caution that page makes concrete: a clean parse is evidence, not proof. An
unknown term resolves to a predicate id that matches nothing, so a typo
compiles into a perfectly valid, perfectly fast query that returns zero rows.
`explain` will show you that query looking healthy.

## `pgrdf_export` — bytes that check themselves {#export}

Canonical N-Triples, byte-sorted, **asserted triples only**. Inferred rows are
never exported — not as a default you can flip, but by construction, because
they re-derive from the asserted ones and shipping them would be shipping a
conclusion as if it were evidence.

The export comes back with the engine's method-labelled digests beside it, and
the tool verifies the bytes it just produced against the graph's manifest.
`bytes_verified: true` is the export confirming it is the thing the manifest
says it is.

## `pgrdf_fingerprint` — three digests, and why {#fingerprint}

Given one graph it returns the manifest's three digests, each labelled with the
method that produced it. Given a second graph to compare against, it returns a
verdict.

Here is a real comparison. Two graphs were loaded with the same seven triples:
one as Turtle with an anonymous `[ ... ]` node, one as N-Triples written in a
different order with the blank node labelled `_:whatever`.

```
FINGERPRINT   ISOMORPHIC
means         same graph, different blank-node labels — PROVEN by rdfc-1.0-sha256
fleet pin     fd1 SAME (evidence only)
```

And the digests underneath:

| | graph A | graph B | |
|---|---|---|---|
| **bytes** `sha256-of-canonical-ntriples` | `38691aba…` | `5eb7900d…` | **differ** |
| **identity** `rdfc-1.0-sha256` | `60fc6540…` | `60fc6540…` | **equal** |
| **structure** `pgrdf-fd1-sha256` | `de3b5a0d…` | `de3b5a0d…` | equal |

Read that table slowly, because it is the whole argument for having three.

These are **the same graph**. Nothing distinguishes them but the name of a
blank node, which is by definition not part of what a graph says. And their
byte digests are different — because canonical N-Triples has to write *some*
label down, and the two labels are not the same string.

An agent comparing byte digests would conclude these graphs differ. It would be
wrong, and it would be wrong in the direction that causes work: re-importing,
re-validating, re-deciding something already settled.

The three answer three different questions:

- **bytes** — *is this the same copy?* Equal means byte-for-byte identical.
  Unequal means very little on its own.
- **identity** — *is this the same graph?* This is RDFC-1.0, the W3C canonical
  form, which relabels blank nodes deterministically. **Equal is proof.**
- **structure** — a fleet interoperability pin. Unequal proves difference;
  equal is evidence only, never proof.

And one rule that holds across all of them: **values are never compared across
methods.** A digest is only meaningful against another digest produced the same
way, which is why every value on this surface arrives carrying its method
rather than as a bare hex string.

[What a digest proves, in more depth →](/lld/what-a-digest-proves)

## `pgrdf_profile` — a census, not a reasoning profile {#profile}

The name invites a misreading, so: this has nothing to do with `owl-rl` or
`rdfs`. Those are [`pgrdf_materialize`'s](/console/mcp-writes#materialize)
business. `pgrdf_profile` describes **one graph**: how many quads, subjects,
predicates and objects; whether the stored count agrees with an actual scan;
and histograms of its predicates and its `rdf:type` classes.

The histograms page, and each page states what it is a page of:

```json
"predicates_window": { "offset": 0, "top": 5, "shown": 5, "of": 5, "ranks": "1–5" }
```

Counts are exact over the whole graph before the window is applied, ties order
by IRI, and the window reports its true totals. A paged view that cannot tell
you what it is a page of is a paged view you can quietly misread — the same
instinct as [a slice naming its rim](/mechanics/watch-it-carve).

The integrity block is the part to watch in anger: `subject_literal`,
`predicate_bnode`, `object_dangling` and friends should all be zero, and
`stored_count.consistent` should be `true`. That last one compares the count
the graph *claims* against a count from a real scan.

---

<p class="pager"><a href="/console/mcp-tools">← Twenty-two tools</a> · <a href="/console/mcp-writes">What changes state →</a></p>
