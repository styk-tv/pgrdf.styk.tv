---
title: Introduction
description: pgRDF — RDF, SPARQL, SHACL and OWL reasoning inside PostgreSQL 18. Load, query, reason over, validate, lock and fingerprint knowledge graphs with SQL functions, from any PostgreSQL client.
---

# Introduction

<div class="glance-grid">
<div class="glance-text">

::: info At a glance
**pgRDF** · RDF, SPARQL, SHACL and OWL reasoning inside PostgreSQL ·
License **MIT** ·
PostgreSQL **18** ·
Latest release [**v0.6.34**](https://github.com/styk-tv/pgRDF/releases/tag/v0.6.34) ·
[Install →](/v0.6/operations/install) ·
[Ten-minute tour →](/v0.6/tour)
:::

</div>
<div class="glance-logo">

[![pgRDF logo](/pgRDF-logo.v0.5.960.png)](/pgRDF-logo.v0.5.png)

</div>
</div>

**pgRDF** is a PostgreSQL extension, written in Rust, that turns your
database into a knowledge-graph engine. With it you can:

- load RDF;
- query and update it with SPARQL 1.1;
- reason over it with OWL 2 RL or RDFS;
- validate it with SHACL;
- lock, fingerprint and export it.

Every operation is a SQL function call, so any PostgreSQL client
already works with it.

```sql
CREATE EXTENSION pgrdf;

SELECT pgrdf.add_graph('http://example.org/people');

SELECT pgrdf.parse_turtle($$
  @prefix ex:   <http://example.org/> .
  @prefix foaf: <http://xmlns.com/foaf/0.1/> .
  ex:alice foaf:name "Alice" ; foaf:knows ex:bob .
  ex:bob   foaf:name "Bob" .
$$, pgrdf.graph_id('http://example.org/people'));

SELECT * FROM pgrdf.sparql($$
  PREFIX foaf: <http://xmlns.com/foaf/0.1/>
  SELECT ?who ?friend WHERE { ?a foaf:name ?who ; foaf:knows ?b . ?b foaf:name ?friend }
$$);
--  {"who": "Alice", "friend": "Bob"}
```

## Try it in two minutes

With Docker and nothing else, run the extension in a stock
`postgres:18` container:

```sh
VER=0.6.34
ARCH=$(uname -m | sed -e 's/x86_64/amd64/' -e 's/aarch64/arm64/')
curl -fsSL https://github.com/styk-tv/pgRDF/releases/download/v$VER/pgrdf-$VER-pg18-glibc-$ARCH.tar.gz | tar -xz

docker create --name pgrdf -e POSTGRES_PASSWORD=pgrdf -p 5432:5432 \
  postgres:18 -c shared_preload_libraries=pgrdf
docker cp pgrdf-$VER-pg18-glibc-$ARCH/lib/pgrdf.so       pgrdf:/usr/lib/postgresql/18/lib/
docker cp pgrdf-$VER-pg18-glibc-$ARCH/share/extension/.  pgrdf:/usr/share/postgresql/18/extension/
docker start pgrdf

until docker exec pgrdf pg_isready -h localhost -U postgres -q; do sleep 1; done
docker exec -it pgrdf psql -U postgres -c 'CREATE EXTENSION pgrdf'
docker exec -it pgrdf psql -U postgres
```

Then follow the **[ten-minute tour](/v0.6/tour)**. Other routes (your
own image, an existing server, Kubernetes, the signed OCI bundle) are
on the [install](/v0.6/operations/install) page.

## What's inside

| | What you get | Start here |
|---|---|---|
| <span class="material-symbols-outlined">storage</span> **Load** | Turtle, N-Triples, TriG, N-Quads, from SQL strings or server files; parallel loaders for very large N-Triples dumps | [Storage](/v0.6/storage/) |
| <span class="material-symbols-outlined">search</span> **Query** | SPARQL 1.1 `SELECT` / `ASK` / `CONSTRUCT` / `DESCRIBE`, aggregates, property paths, named graphs, full UPDATE; results are JSONB rows you can join with any table | [Query](/v0.6/query/) |
| <span class="material-symbols-outlined">psychology</span> **Reason** | OWL 2 RL or RDFS materialization, stored beside your data, with a freshness flag | [Inference](/v0.6/inference/) |
| <span class="material-symbols-outlined">fact_check</span> **Validate** | W3C SHACL Core (25/25 on the conformance suite) plus SHACL-SPARQL, with the report as JSONB | [Validation](/v0.6/validation/) |
| <span class="material-symbols-outlined">account_tree</span> **Manage graphs** | Inventory, copy / move / clear / drop, carving by predicate or neighbourhood, write locks, integrity checks | [Graphs](/v0.6/graphs/) |
| <span class="material-symbols-outlined">verified</span> **Identity and export** | Canonical graph digests (W3C RDFC-1.0), canonical N-Triples export, a manifest anyone can verify offline | [Identity](/v0.6/identity/) |
| <span class="material-symbols-outlined">settings</span> **Operate** | Standard SQLSTATE error codes, per-query completeness, settings, capability listing, statistics | [Errors and diagnostics](/v0.6/operations/errors) |

## Why inside PostgreSQL

| | A separate triple store | pgRDF |
|---|---|---|
| Where the graph lives | Another server to run | In your PostgreSQL database |
| Backups, replication, point-in-time recovery | Its own tooling | PostgreSQL's |
| Users, roles, TLS | Its own | PostgreSQL's |
| Combining graph and relational data | Export, sync, glue code | One SQL query |
| Transactions | Separate | Graph changes commit or roll back with the rest of your transaction |

## Who it's for

<div class="icon-bullets">

- <span class="material-symbols-outlined">code</span> **Application developers**: start with the [tour](/v0.6/tour) and the client guides for [Python](/v0.6/clients/python), [Node.js](/v0.6/clients/typescript), [Go](/v0.6/clients/go) and [Rust](/v0.6/clients/rust).
- <span class="material-symbols-outlined">query_stats</span> **Data engineers**: see [loading](/v0.6/storage/), [SPARQL](/v0.6/query/) and [combining with SQL](/v0.6/operations/sql-composition).
- <span class="material-symbols-outlined">school</span> **Ontologists**: see [reasoning](/v0.6/inference/) and [validation](/v0.6/validation/).
- <span class="material-symbols-outlined">settings</span> **Operators**: see [install](/v0.6/operations/install), [errors and diagnostics](/v0.6/operations/errors) and [scale](/v0.6/scale/).
- <span class="material-symbols-outlined">build</span> **Contributors**: see the [internals](/v0.6/internals/).

</div>

## Scale

The same extension runs a few triples in a container and very large
graphs on one server:

- a complete **Wikidata "truthy" dump, 8.2 billion triples**, loaded
  into a single instance;
- the full load → reason → query pipeline at **LUBM-500**, ending in a
  112-million-quad materialized closure.

See [Scale and benchmarks](/v0.6/scale/).

## Get the bits

- **Releases:** [github.com/styk-tv/pgRDF/releases](https://github.com/styk-tv/pgRDF/releases).
  Archives for PostgreSQL 18 on x86-64 and arm64, with `SHA256SUMS`.
- **Signed OCI bundle:** `ghcr.io/styk-tv/pgrdf-bundle`, with SLSA
  build provenance you can check with
  `gh attestation verify oci://ghcr.io/styk-tv/pgrdf-bundle:0.6.34 --repo styk-tv/pgRDF`.
- **Current version and digests:**
  [LATEST.md](https://github.com/styk-tv/pgRDF/blob/main/LATEST.md).
- **What changed:** [CHANGELOG](https://github.com/styk-tv/pgRDF/blob/main/CHANGELOG.md).
- **Source:** [github.com/styk-tv/pgRDF](https://github.com/styk-tv/pgRDF).

[**Next — the ten-minute tour →**](/v0.6/tour)
