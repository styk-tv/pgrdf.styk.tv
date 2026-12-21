---
title: "Two tables, and that is the store"
description: "The whole of pgRDF's storage is a dictionary of terms and a table of integer quads. Watch three triples land in both."
order: 1
outline: [2, 2]
---

# Two tables, and that is the store

<p class="page-q">What is actually on disk?</p>

Two tables. A dictionary that holds each distinct RDF term once, and a quad table that holds five integers per statement. Everything else — SPARQL, reasoning, SHACL, digests — is work done over those.

Press the button and watch three triples arrive.

<TwoTables />

## Nine slots, eight rows {#count}

Three triples have nine term positions between them. The dictionary ends with eight rows, and the arithmetic of that difference is the whole idea.

`ex:alice` appears three times and is stored **once**. That is the saving, and on a real graph it is not a saving of one row in nine — a graph repeats its subjects, its predicates and its class IRIs relentlessly, so the dictionary converges on the number of *distinct* terms while the quad table grows with the number of statements.

Then the other direction: the third triple adds **three** rows for two visible terms. `xsd:integer` is interned as a URI term in its own right, because a literal's datatype is stored as a dictionary id and not as a string. A typed literal therefore costs two rows the first time its datatype is seen, and one row after that.

## The columns, and what each is for {#columns}

```sql
CREATE TABLE _pgrdf_quads (
    subject_id   BIGINT  NOT NULL,
    predicate_id BIGINT  NOT NULL,
    object_id    BIGINT  NOT NULL,
    graph_id     BIGINT  NOT NULL DEFAULT 0,
    is_inferred  BOOLEAN NOT NULL DEFAULT FALSE
) PARTITION BY LIST (graph_id);
```

Five columns, and the last two are the interesting ones.

`graph_id` is the partition key, so [a graph is a partition](/lld/partitions-are-graphs) rather than a filter on a shared heap. `is_inferred` separates what you wrote from what was [derived from it](/lld/one-boolean-apart) — in the same table, one boolean apart.

The first three are the statement itself, as `bigint`s. Nothing in the hot path of a query compares a string; [the translation resolves your constants to ids up front](/mechanics/sparql-becomes-sql) and the scan compares integers.

## Why the ids on this page are 1, 2, 3 {#ids}

Because real ones would teach you something false.

Dictionary ids are assigned **in load order**, from an identity column. Load the same file into a fresh database and you get the same graph with different numbers. Load it into a different database on the same server and you get different numbers again — the dictionary is an ordinary table and therefore per-database.

<p class="lede">An id is an address inside one copy of one database. It is not a name, and nothing outside that database should ever hold one.</p>

This matters more than it sounds, and the next page but one shows a bug class that exists entirely because of it: a cache that forgot which database an id came from would hand out ids that mean a different term, and the caller would write quads pointing at terms it never saw. One field in a key prevents it. [That field, and why](/lld/three-caches#scoping).

The real ids on this site appear in exactly one place — [the SQL a query compiles to](/mechanics/sparql-becomes-sql), where `rdf:type` happened to be term `12` and `foaf:Person` term `7402421` on the bench they were read from, and would be other numbers on yours.

## What identifies a graph, then {#identity}

Not its ids, and not its bytes either. A graph's identity across copies is [its canonical digest](/lld/), computed over a canonical relabelling rather than over whatever labels one parse happened to mint.

---

<p class="pager"><a href="/lld/">← How it is built</a> · <a href="/lld/the-dictionary">The dictionary →</a></p>
