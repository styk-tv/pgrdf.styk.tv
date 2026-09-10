---
title: Pillar 1 — Semantic storage
description: RDF storage in PostgreSQL. Turtle, N-Triples, TriG and N-Quads go in; dictionary-encoded, hexastore-indexed quads come out, one partition per named graph, up to the full 8.2-billion-triple Wikidata graph.
---

# <span class="material-symbols-outlined icon-blue">storage</span>Pillar 1 — Semantic storage

RDF storage in PostgreSQL. Turtle, N-Triples, TriG or N-Quads go in;
dictionary-encoded, hexastore-indexed quads come out, one partition per
named graph, queryable with SPARQL or SQL from any Postgres client.

::: info Billion-scale ingest
The [staged bulk loader](/v0.6/storage/staged-loader) loaded the
complete **8.2-billion-triple Wikidata "truthy" dump** into a single
PostgreSQL instance, dictionary-encoded with a full SPO/POS/OSP index
set. It runs as a pool of background workers, commits after each phase
(STAGE → DICT → RESOLVE → INDEX) and sizes itself to the host.
:::

## Features in this pillar

<div class="icon-bullets">

- <span class="material-symbols-outlined">description</span> [**Load Turtle from disk**](/v0.6/storage/load-turtle) — read a `.ttl` / `.nt` file from the database server into a graph; on a preloaded server, N-Triples go to the staged loader.
- <span class="material-symbols-outlined">bolt</span> [**Native staged bulk loader**](/v0.6/storage/staged-loader) — `load_turtle_staged_run`: a multi-worker, commit-per-phase loader for very large N-Triples files.
- <span class="material-symbols-outlined">description</span> [**Inline Turtle / TriG / N-Quads ingest**](/v0.6/storage/parse-turtle) — load RDF from a SQL string; `parse_trig` / `parse_nquads` for formats that name their graphs.
- <span class="material-symbols-outlined">query_stats</span> [**Verbose ingest statistics**](/v0.6/storage/verbose-stats) — a JSONB report of the loader path, triples, skipped lines and timings.
- <span class="material-symbols-outlined">storage</span> [**Per-graph partitions**](/v0.6/storage/graph-partitions) — each graph is its own partition: cheap whole-graph operations, isolated namespaces.
- <span class="material-symbols-outlined">account_tree</span> [**Named graphs (IRI and id)**](/v0.6/storage/named-graphs) — create graphs by IRI and move between IRIs and ids.
- <span class="material-symbols-outlined">account_tree</span> [**Hexastore + dictionary**](/v0.6/storage/hexastore) — every term stored once, every triple indexed three ways (SPO/POS/OSP).
- <span class="material-symbols-outlined">description</span> [**Term types**](/v0.6/storage/term-types) — typed literals, language tags, blank nodes, RDF collections.
- <span class="material-symbols-outlined">bolt</span> [**Bulk ingest**](/v0.6/storage/bulk-ingest) — the loader family and how to choose between the standard, bulk, streaming and staged paths.
- <span class="material-symbols-outlined">bolt</span> [**Shared-memory term cache**](/v0.6/storage/shmem-cache) — a cross-session cache for terms that keep coming back.
- <span class="material-symbols-outlined">build</span> [**Graph lifecycle**](/v0.6/storage/lifecycle) — `drop_graph`, `clear_graph`, `copy_graph`, `move_graph` as whole-graph operations.

</div>

## At a glance

pgRDF must be listed in `shared_preload_libraries` (then restart the
server) for the shared term cache and the staged loader. See
[Install](/v0.6/operations/install).

```sql
CREATE EXTENSION pgrdf;

-- Create a graph and load some Turtle into it.
SELECT pgrdf.add_graph('http://example.org/people');
SELECT pgrdf.parse_turtle('
@prefix ex:   <http://example.org/> .
@prefix foaf: <http://xmlns.com/foaf/0.1/> .

ex:alice a foaf:Person ; foaf:name "Alice" ; foaf:knows ex:bob .
ex:bob   a foaf:Person ; foaf:name "Bob" .
', pgrdf.graph_id('http://example.org/people'));
--  → 5

-- A file on the database server loads the same way:
--   SELECT pgrdf.load_turtle('/path/on/server/people.ttl',
--                            pgrdf.graph_id('http://example.org/people'));

-- Inspect
SELECT graph_id, iri, asserted FROM pgrdf.graph_inventory();
--  graph_id |            iri            | asserted
-- ----------+---------------------------+----------
--         0 | urn:pgrdf:graph:0         |        0
--         1 | http://example.org/people |        5

SELECT * FROM pgrdf.sparql('
  PREFIX foaf: <http://xmlns.com/foaf/0.1/>
  SELECT ?name WHERE { ?person a foaf:Person ; foaf:name ?name }');
--  {"name": "Bob"}
--  {"name": "Alice"}
```

For more on managing graphs (inventory, copying, carving, locking), see
[Managing graphs](/v0.6/graphs/).

[**Next — Load Turtle from disk →**](/v0.6/storage/load-turtle)

## Further reading

<div class="icon-bullets">

- <span class="material-symbols-outlined">info</span> The [RDF 1.1 Primer](https://www.w3.org/TR/rdf11-primer/) — RDF foundations.
- <span class="material-symbols-outlined">description</span> [RDF 1.1 Turtle](https://www.w3.org/TR/turtle/) — the format `parse_turtle` and `load_turtle` read.
- <span class="material-symbols-outlined">code</span> The partitioning chapter of the [PostgreSQL manual](https://www.postgresql.org/docs/current/ddl-partitioning.html).

</div>
