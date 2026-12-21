---
title: "The dry run has two answers"
description: "pgrdf_explain compiles the SQL without reading a row. It returns two fields, only one of them is the verdict, and the field named for unsupported things was empty on every query that cannot run."
order: 23
outline: [2, 2]
---

# The dry run has two answers

<p class="claim measured">measured · pgRDF 0.6.44 · six queries, two of which cannot execute</p>

Before a query touches data, you can ask the engine what it would do with it.
`pgrdf_explain` parses the SPARQL, compiles the SQL, and reads nothing: no
rows, no locks, no cost. For an agent about to run something expensive against
a graph it has never seen, that is the cheapest safety check available.

It comes back with two readings. One of them is the verdict. The other was
`[]` on every query below, including both that refuse.

<WatchItPlan />

## Your IRI is an integer before the query starts

The simplest case first. One triple pattern, `?r ex:version ?v`, compiles to
one scan:

```sql
FROM pgrdf._pgrdf_quads q1
WHERE q1.predicate_id = 9271296
  AND q1.graph_id = …
```

`ex:version` is not in there. By the time a plan exists, the IRI has been
resolved to a dictionary integer, and every comparison the database makes is
between two `bigint`s rather than two strings. This is the same dictionary
whose first population costs
[fifty-seven milliseconds and whose second costs nothing](/mechanics/where-the-time-goes) —
seen from the other end, at plan time, where it has already paid for itself.

<p class="behind"><span class="behind-k">note</span> The integer is this bench's id for that term, assigned when the term was first seen. It is not portable and it is not meaningful on its own; what matters is that there is one, and that it is what the scan actually compares.</p>

## The field named for unsupported things

Here is the part worth internalising. Hand `pgrdf_explain` a `FILTER NOT
EXISTS`:

```sparql
SELECT ?r WHERE {
  ?r a ex:Release
  FILTER NOT EXISTS { ?r ex:version ?v }
}
```

The parse comes back clean. `bgp_pattern_count: 1`. And:

```
unsupported_algebra: []
```

Execute it and you get a typed refusal — `0A000`, `feature_not_supported`,
*FILTER expression not translatable* — the same sentence the dry run was
already carrying, in its **other** field:

```
sql: "unavailable: sparql: FILTER expression not translatable: Not(Exists(…))"
```

So the two readings disagree about whether this query can run, and the one
that is right is the one you would not think to check. `unsupported_algebra`
reports on the algebra the *parser* could not place. A FILTER that parses
perfectly and has no SQL translation is not in its remit, and it says so by
staying empty.

Across the six queries in the figure, `unsupported_algebra` was an empty list
every single time — on the four that execute and on the two that refuse. **An
empty list there is not a clearance.** The verdict is whether `sql` is a plan
or a string beginning `unavailable:`.

## A refusal worth more than the answer

The second query that cannot run is this one:

```sparql
SELECT ?s WHERE {
  VALUES ?g { <urn:a> <urn:b> }
  GRAPH ?g { ?s ?p ?o }
}
```

That is ordinary SPARQL. It parses here, and in the browser above it runs and
returns a count without complaint. pgRDF refuses it, and the refusal is the
most useful text on this page:

> …the binding is not joined into graph resolution on the SELECT/CONSTRUCT
> path and the answer would **silently widen to every graph** (pgRDF#109).
> Enumerate explicit `GRAPH <iri>` groups instead. **Refusing instead of
> returning a wrong answer.**

Four things in one field: what is broken, what the wrong answer would have
looked like, the cure, and the reason for refusing. This query would not have
errored. It would have returned rows — rows drawn from every graph in
the store rather than the two named, which is
[the failure mode that manufactures a disagreement out of nothing](/mechanics/which-graph-answered).

A refusal you can read at plan time is worth more than a result you have to
audit afterwards.

## The rewrite costs nothing but the rewrite

`FILTER NOT EXISTS` is refused. The same question asked the other way is not:

```sparql
SELECT ?r WHERE {
  ?r a ex:Release
  OPTIONAL { ?r ex:version ?v }
  FILTER(!BOUND(?v))
}
```

which compiles to exactly what the first form means anyway —

```sql
LEFT JOIN LATERAL (SELECT q3.object_id AS v0 … OFFSET 0) q2 ON TRUE
WHERE … AND (NOT ((q2.v0 IS NOT NULL)))
```

— and returns `ex:r2` and `ex:r4`: the two releases with no version, which is
also what the browser above finds using the form that was refused. Two engines,
two syntaxes, one answer. The refusal cost a rewrite and no correctness.

## The limit is in the plan

The last step is a property path, `ex:items/rdf:rest*/rdf:first`. It desugars
into three triple patterns and a walk, and the walk carries its ceiling as a
literal constant:

```sql
INNER JOIN LATERAL (
  SELECT w.start, w.reached
  FROM pgrdf._path_walk(ARRAY[40], …, false, 64, 0, false) w
  UNION SELECT … ) AS q2
```

**64.** The depth cap, visible before a single row is read. On a two-element
list it will never matter. On
[a chain of seventy links it is the difference between an answer and a quiet one](/mechanics/the-walk-that-stopped) —
and this is where you could have seen it coming.

<p class="behind"><span class="behind-k">measured</span> That path query parses, compiles and executes on 0.6.44, returning both members with <code>path_depth_truncations: 0</code>. The agreement with the browser is exact. Every query above was both explained and executed; a dry run alone was never taken as the finding.</p>

## What to do with it

**Explain before you run anything generated.** If a query was assembled by a
program — an agent, a template, a UI — the dry run is the cheapest possible
place to find out it cannot execute. It reads nothing, so there is no reason
not to.

**Read `sql`, not `unsupported_algebra`.** The empty list is the field that
looks like a verdict and is not. If you are writing a gate around this, gate on
whether `sql` starts with `unavailable:`.

**Treat a clean dry run as evidence, not proof.** The engine ships that caveat
with every explain call, and it is the correct posture for any instrument: a
plan is what the compiler believes, and execution is what happened. The two
have disagreed before. Everything on this page was executed as well as
explained, for exactly that reason.

<p class="go"><a href="/mechanics/the-walk-that-stopped">The cap, reached →</a> · <a href="/mechanics/typed-refusal">Why a refusal is not a fault →</a></p>
