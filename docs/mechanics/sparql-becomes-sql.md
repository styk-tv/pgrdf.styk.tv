---
title: "Where SPARQL becomes SQL"
description: "pgRDF does not interpret SPARQL. It translates it into one SQL statement over an integer-keyed table, and you can read the statement before you run it."
order: 13
outline: [2, 2]
---

# Where SPARQL becomes SQL

<p class="page-q">What is actually executing my query?</p>

PostgreSQL is. Not a graph engine beside it, not a layer that fetches rows and joins them itself — the planner and executor that are already there, on a statement pgRDF writes for them.

You do not have to take that on trust. `pgrdf.sparql_sql` hands you the statement. <span class="tag shipped">shipped</span>

<SparqlToSql />

<p class="behind"><span class="behind-k">measured</span> Every statement above is what <code>pgrdf.sparql_sql</code> returned on a live pgRDF 0.6.44 whose version, build id and extension version were all equal. Only whitespace has been changed. <span class="tag measured">measured</span></p>

## The dictionary is the whole trick {#dictionary}

An RDF term is a long string. A graph of any size repeats the same long strings millions of times, and comparing them is what makes naive triple stores slow.

So each distinct term is stored **once**, with a `bigint` id, and the quad table holds ids. Translation resolves every constant in your query to its id up front — `rdf:type` to `12`, `foaf:Person` to `7402421` — and after that there is no string in the hot path at all. The scan compares integers. The dictionary is consulted only at the end, to turn surviving ids back into the terms you asked for.

That is also why a repeated query shape reuses its plan even when the constants differ: the *shape* of the SQL is identical, only the integers change.

## A typo is a valid query {#minusone}

Select the fourth tab and look at what it compiles to.

A term that is not in the dictionary resolves to **−1**. No row carries −1, so the statement is well formed, the planner handles it instantly, and it matches nothing.

<p class="lede">No error. No warning. A misspelled predicate and a genuinely empty result produce the same SQL and the same zero rows.</p>

This is not a flaw to be fixed — it is the only behaviour consistent with [absence not being denial](/mechanics/absence-is-not-denial). The engine cannot know whether you meant a term that is not there yet or a term that does not exist. What it can do is never pretend to.

It is also, precisely, [the empty-pass problem](/mechanics/empty-pass) wearing different clothes. Zero rows is an honest answer to a question nobody checked the sense of, and the defence is the same one: read coverage, not just the result.

## Refused on the request, never on the data {#refusal}

The last tab is a query pgRDF will not run. The parse succeeds, it names `Service (federation)` as unsupported algebra, and no SQL comes back.

The important word is *never*. The same text refuses over an empty graph and over a full one. [Since 0.6.41 that is guaranteed](/mechanics/who-acts#repeatable) — some checks used to run per result row, so an unsupported query whose pattern matched nothing used to succeed.

<p class="behind"><span class="behind-k">the engine's own caveat, carried here verbatim in spirit</span> A clean dry-run is evidence, not proof — execution refusals are typed and final. There are constructs that parse as runnable and still refuse when executed.</p>

So use the dry run to learn, and the typed refusal to decide.

## Why this matters more than it sounds {#why}

Three things follow from the translation being *real SQL in one statement*, and each is worth more than the trick itself.

- **The planner sees everything.** A `FILTER` is a `WHERE` clause in the same statement, not a sieve applied to rows already shipped. Statistics, indexes and join order all apply.
- **Everything PostgreSQL has, you have.** `EXPLAIN` works. `pg_stat_statements` works. The budget and the cancel are the database's, not a library's.
- **It is inspectable before it is expensive.** You can read the statement, and plan it, without running it.

<p class="go"><a href="/mechanics/run-a-query-here">Run queries against both graphs in your browser →</a></p>

---

<p class="pager"><a href="/mechanics/closure-is-a-fixpoint">← Closure is a fixpoint</a> · <a href="/mechanics/">All the mechanics</a> · <a href="/mechanics/who-acts">The code names who acts →</a></p>
