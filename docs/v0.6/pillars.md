---
title: The four pillars
description: pgRDF is one PostgreSQL 18 extension with four parts under the pgrdf schema (RDF storage, SPARQL query and update, OWL 2 RL and RDFS reasoning, SHACL validation) that all work on the same graphs.
---

# The four pillars at a glance

pgRDF is one PostgreSQL extension with four parts under the `pgrdf`
schema. They share one set of graphs: the graph you load is the one you
query, reason over, and validate.

```mermaid
flowchart LR
    A[Turtle / TriG / N-Quads / SPARQL UPDATE]:::input -->|load| B[Storage]
    B -->|SPARQL SELECT / ASK / CONSTRUCT| C[Query]
    B -->|materialize| D[Reasoning]
    D -->|writes inferred triples back| B
    B -->|validate| E[Validation]
    F[SHACL shapes graph]:::input -->|shapes| E
    C -->|JSONB rows| G[Your app / SQL]:::output
    E -->|validation report JSONB| G

    classDef input fill:#0f9d6e,stroke:#0d8a61,color:#fff;
    classDef output fill:#336791,stroke:#244a64,color:#fff;
```

| Pillar | What it gives you | Main functions |
|---|---|---|
| **[1 · Storage](/v0.6/storage/)** | RDF in dictionary-encoded PostgreSQL tables, one partition per named graph. Load Turtle, TriG or N-Quads from a string or a file on the server. The [staged loader](/v0.6/storage/staged-loader) loads large N-Triples dumps in parallel. | `add_graph`, `parse_turtle`, `parse_trig`, `parse_nquads`, `load_turtle`, `load_turtle_staged_run` |
| **[2 · Query](/v0.6/query/)** | SPARQL 1.1 SELECT, ASK, CONSTRUCT, DESCRIBE and UPDATE: joins, `FILTER`, `OPTIONAL`, `UNION`, `MINUS`, `VALUES`, `BIND`, subqueries, aggregates, `ORDER BY`, `GRAPH`, property paths. Results are JSONB rows you can [join with SQL](/v0.6/operations/sql-composition). Some constructs are [not supported](/v0.6/query/#not-supported). | `sparql`, `construct`, `describe` |
| **[3 · Reasoning](/v0.6/inference/)** | OWL 2 RL or RDFS forward chaining. Inferred triples are stored beside the asserted ones, visible to queries and validation, and replaced on each run. | `materialize` |
| **[4 · Validation](/v0.6/validation/)** | SHACL Core (all 98 W3C Core tests pass, in all three validation modes), plus SHACL-SPARQL constraints in `'pgrdf'` mode. The report is JSONB you can store, query, or use to gate a load. | `validate` |

## One workflow, all four

This runs on any server with pgRDF installed and `pgrdf` in
`shared_preload_libraries` (see [Install](/v0.6/operations/install)).
It uses inline data, so there are no files to copy.

```sql
CREATE EXTENSION IF NOT EXISTS pgrdf;

-- 1. Storage: a data graph and a shapes graph.
SELECT pgrdf.add_graph('https://example.com/graph/orders');
SELECT pgrdf.add_graph('https://example.com/graph/order-shapes');

SELECT pgrdf.parse_turtle($$
@prefix ex:   <http://example.com/> .
@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .
ex:BulkOrder rdfs:subClassOf ex:Order .
ex:o1 a ex:BulkOrder ; ex:placedBy ex:acme   ; ex:total 1500 .
ex:o2 a ex:Order     ; ex:placedBy ex:globex ; ex:total 250 .
ex:o3 a ex:BulkOrder ;                         ex:total 4200 .
$$, pgrdf.graph_id('https://example.com/graph/orders'));

SELECT pgrdf.parse_turtle($$
@prefix sh: <http://www.w3.org/ns/shacl#> .
@prefix ex: <http://example.com/> .
ex:OrderShape a sh:NodeShape ;
  sh:targetClass ex:Order ;
  sh:property [ sh:path ex:placedBy ; sh:minCount 1 ] .
$$, pgrdf.graph_id('https://example.com/graph/order-shapes'));

-- 2. Reasoning: every BulkOrder is also an Order.
SELECT pgrdf.materialize(pgrdf.graph_id('https://example.com/graph/orders'))
       -> 'inferred_triples_written';
-- 10

-- 3. Validation: the shape targets ex:Order, which o3 only is by inference.
SELECT r->>'focusNode' AS focus, r->>'resultMessage' AS message
  FROM jsonb_array_elements(
         pgrdf.validate(pgrdf.graph_id('https://example.com/graph/orders'),
                        pgrdf.graph_id('https://example.com/graph/order-shapes'))
         -> 'results') AS r;
--          focus         |          message
-- -----------------------+---------------------------
--  http://example.com/o3 | MinCount(1) not satisfied

-- 4. Query: large orders, including the inferred ones.
SELECT sparql->>'order' AS "order", sparql->>'total' AS total
  FROM pgrdf.sparql($$
    PREFIX ex: <http://example.com/>
    SELECT ?order ?total
     WHERE { ?order a ex:Order ; ex:total ?total
             FILTER(?total > 1000) }
     ORDER BY ?total
  $$);
--          order         | total
-- -----------------------+-------
--  http://example.com/o1 | 1500
--  http://example.com/o3 | 4200
```

Run `validate` before `materialize` and the graph conforms: without
reasoning, nothing tells the validator that `o3` is an order.

## How each part scales

- **Loading scales with cores.** The staged loader spreads its work over
  a pool of background workers; it has loaded the complete
  8.2-billion-triple Wikidata `truthy` dump into one instance (see
  [Scale & benchmarks](/v0.6/scale/)).
- **Reasoning and validation run in one backend.** Size the graph you
  reason over to the machine: carve the part you need into its own graph
  with `carve_graph` (see [Graphs](/v0.6/graphs/)) and materialize that.
  [Processes & flows](/v0.6/process/) walks through the patterns.

## Beyond the four pillars

<div class="icon-bullets">

- <span class="material-symbols-outlined">account_tree</span> [**Graphs**](/v0.6/graphs/): inventory, copy and move, locks, and carving one graph out of another.
- <span class="material-symbols-outlined">verified</span> [**Identity**](/v0.6/identity/): canonical digests, manifests and N-Triples export for proving what a graph contains.
- <span class="material-symbols-outlined">fact_check</span> [**Errors and diagnostics**](/v0.6/operations/errors): SQLSTATE codes, completeness checks, settings, and what the server supports.

</div>

[**Take the ten-minute tour →**](/v0.6/tour) · [**Pillar 1 · Storage →**](/v0.6/storage/)
