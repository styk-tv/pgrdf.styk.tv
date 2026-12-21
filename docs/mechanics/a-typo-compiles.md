---
title: "A typo compiles"
description: "A misspelled term is a perfectly legal IRI. The query is valid, the plan is fast, and the answer is zero rows — the same zero rows a correct query returns when the data genuinely is not there."
order: 11
outline: [2, 2]
---

# A typo compiles

<p class="page-q">The query returned nothing. Was that the data, or was it me?</p>

In SQL, a column that does not exist is an error. The statement does not run,
nobody gets a result set, and the message names the column. You find out
immediately, and you find out for free.

RDF has no such moment. A predicate is an IRI, any IRI is well-formed, and a
graph that has never heard of one is not in a position to object. So the query
is valid, the plan is built, the plan is fast, and the answer is **zero rows**.

<WatchItMiss />

## Nothing distinguishes the three failures {#three}

Watch what steps 3, 4 and 5 have in common with a correct query over absent
data: *everything*. Same shape of answer, same absence of warning, same
millisecond. There is no field in the result that differs.

| What went wrong | What you get back |
|---|---|
| `ex:workson` — one letter | no rows |
| `foaf:worksOn` — right word, wrong vocabulary | no rows |
| `ex:Engneer` — a class nobody defined | no rows |
| nothing went wrong, the graph is simply silent | no rows |

The fourth row is the one that makes this hard. If an empty answer always meant
a mistake you would learn to check. It does not — [an empty answer is a
perfectly good answer](/mechanics/absence-is-not-denial), and most of the time
it is the right one.

## What the engine is doing {#engine}

pgRDF resolves every term in a query to an integer id before any matching
happens — [the dictionary](/lld/the-dictionary) is how a graph of IRIs becomes
a table of integers.

A term the graph has never seen has no id. It resolves to a **sentinel** —
`-1` — and a pattern against `-1` is a pattern no row can satisfy.

You can see it. Here are the two SQL statements pgRDF compiles for the two
queries, asked of a live engine and printed verbatim. The correct one:

```sql
SELECT (SELECT lexical_value FROM pgrdf._pgrdf_dictionary
        WHERE id = q1.subject_id) AS "who"
FROM pgrdf._pgrdf_quads q1 WHERE q1.predicate_id = 9271075
```

And the one with the lowercase `s`:

```sql
SELECT (SELECT lexical_value FROM pgrdf._pgrdf_dictionary
        WHERE id = q1.subject_id) AS "who"
FROM pgrdf._pgrdf_quads q1 WHERE q1.predicate_id = -1
```

They are **the same statement**. Same projection, same table, same shape of
scan. One integer differs — the id this bench assigned to `ex:worksOn`, against
a sentinel that matches no row in any graph.

So the typo does not produce a broken query, or a slow one, or a suspicious
one. It produces a correct, efficient query that answers a question nobody
meant to ask.

[Where SPARQL becomes SQL, and what you can read off the plan →](/mechanics/sparql-becomes-sql)

## `explain` can catch it, if you read the right half {#explain}

[`pgrdf_explain`](/console/mcp-reads#explain) returns two things: the parsed
algebra, and the SQL. Only one of them knows.

The **algebra** is identical for both queries and clean for both — one BGP
pattern, the expected variables, `unsupported_algebra: []`. Nothing there could
tell you. As programs, both queries are entirely fine.

The **SQL** gives it away completely. `predicate_id = -1` is a predicate no row
in any graph satisfies, and it appears for exactly one reason: a term that is
not in the dictionary.

::: tip A CHEAP PRE-FLIGHT
Run `pgrdf_explain` and grep its `sql` for `= -1`. A hit means at least one
term in your query is unknown to this database, before you have run anything
or interpreted an empty result.
:::

This is what the tool's own caveat is pointing at — *a clean dry-run is
evidence, not proof*. Clean parse, clean plan, and a constant in the WHERE
clause that quietly guarantees nothing comes back.

## So ask the other question {#ask}

The graph is not withholding anything. It will tell you its whole vocabulary
the moment you ask for the vocabulary rather than for a term in it:

```sparql
SELECT DISTINCT ?p WHERE { ?s ?p ?o } ORDER BY ?p
```

That is step 6, and on this graph it returns three rows — the complete list of
predicates in use. A term not in that list cannot match anything, and now you
know which case you are in.

For a real graph you want the counts too, which is what
[`pgrdf_profile`](/console/mcp-reads#profile) is for: a predicate histogram and
an `rdf:type` histogram over the whole graph, exact counts, windowed with the
true totals stated. One call, and the vocabulary stops being a thing you
remember and starts being a thing you looked up.

::: tip THE HABIT WORTH BUILDING
When a query returns zero rows, do not ask *why is this empty*. Ask **is every
term in my query a term this graph uses** — and answer it with a query rather
than by re-reading your own SPARQL, because re-reading is how the typo survived
the first time.
:::

## Why this matters more for agents than for people {#agents}

A person who gets zero rows twice gets suspicious. An agent writing SPARQL from
a schema description does not have that instinct, and an empty result is a
perfectly plausible thing to act on — it will conclude *there are no engineers*
and proceed, confidently, on a premise it invented out of a lowercase letter.

Which is the argument for the vocabulary query as a step rather than a
debugging move. [A refusal would be better than
this](/mechanics/refusal-or-fault) — a refusal is addressed to you and names a
cure. Zero rows is addressed to nobody.

<p class="trail"><a href="/mechanics/absence-is-not-denial">Absence is not denial</a> → <a href="/mechanics/sparql-becomes-sql">Where SPARQL becomes SQL</a> → <a href="/console/mcp-reads#profile">Ask what the graph holds</a></p>
