---
title: Run anything at what it is supposed to mean
description: pgRDF keeps the meaning — the classes, the rules, the shapes — inside PostgreSQL, beside the data it describes. A Rust extension for RDF, SPARQL, SHACL and OWL 2 RL reasoning.
---

# Run anything at what it is supposed to mean

<p class="lede">pgRDF keeps the meaning — the classes, the rules, the shapes — inside PostgreSQL, beside the data it describes. Send a graph at it and two things come back: everything that follows from what you sent, and a typed set of directions to wherever it diverges. Neither one is a pass mark.</p>

The usual pitch for an ontology stack is compliance: write OWL, write SHACL, run the checker, collect a tick. It sounds like paperwork because, framed that way, it is. The interesting behaviour is the other half — what the reasoner found that nobody wrote down, and what the validator is telling you to do next.

```sql
CREATE EXTENSION pgrdf;

SELECT pgrdf.parse_turtle($$
  @prefix ex: <http://example.org/> .  @prefix foaf: <http://xmlns.com/foaf/0.1/> .
  ex:alice a ex:Engineer .  ex:Engineer rdfs:subClassOf foaf:Person .
$$, pgrdf.graph_id('http://example.org/people'));

SELECT pgrdf.materialize('people', profile => 'owl-rl');   -- what follows
SELECT pgrdf.validate('people', 'shapes');                 -- where it diverges
```

Every operation is a SQL function call, so any PostgreSQL client already works with it — psql, your ORM, a notebook, an agent holding a connection string.

## Three ways in {#ways-in}

<ul class="cards">
<li class="card"><a href="/mechanics/"><span class="card-k">Show me how it behaves</span><span class="card-t">Mechanics</span><span class="card-n">three figures you can operate</span></a></li>
<li class="card"><a href="/console/"><span class="card-k">Show me the interface</span><span class="card-t">The console</span><span class="card-n">25 parts, pictured</span></a></li>
<li class="card"><a href="/v0.6/tour"><span class="card-k">Let me read the manual</span><span class="card-t">Reference</span><span class="card-n">install, tour, every function</span></a></li>
</ul>

## Why failure is the useful half {#failure}

A conforming graph is silent. Conformance tells you only that nothing you thought to ask about went wrong, and it is the least informative answer the system can give.

A failing graph speaks, and it speaks in structure rather than prose. Every validation result carries where it happened, which path it took, **what kind of wrong it is**, and the evidence. That third field is a type drawn from a closed set, and each type implies a different next move — so handling failure is a `CASE` over a vocabulary, not a reading exercise.

That matters more now than it did, because the thing reading the report is increasingly not a person. An agent cannot act on *validation failed*. It can act on a named constraint component at a named path on a named node.

<p class="go"><a href="/mechanics/typed-refusal">See a validation report route itself →</a></p>

## What is true today {#true-today}

| | |
|---|---|
| RDF, SPARQL 1.1, named graphs, SPARQL Update | <span class="tag shipped">shipped</span> |
| OWL 2 RL and RDFS materialization, with graph diff | <span class="tag shipped">shipped</span> |
| SHACL Core — 98 of 98 W3C tests, in all three validation modes, graded on the `sh:conforms` verdict | <span class="tag measured">measured</span> |
| SHACL-SPARQL — 23 tests vendored; 10 gated, 13 measured against open issues | <span class="tag gated">gated</span> |
| PostgreSQL 18, built and released by CI with SLSA build provenance | <span class="tag shipped">shipped</span> |
| Running real computation in your browser, on this site | <span class="tag roadmap">roadmap</span> |

Current release **v0.6.44** · MIT · written in Rust with `pgrx`. The project publishes one artifact, an attested `pgrdf-bundle`, which you can verify offline before you install it.

<p class="go"><a href="/v0.6/operations/install">Install →</a> · <a href="/v0.6/tour">Ten-minute tour →</a> · <a href="https://github.com/styk-tv/pgRDF/blob/main/LATEST.md">Artifacts and digests →</a></p>

## How this site states things {#claims}

Every figure and number here says what it rests on, because a documentation site that cannot distinguish between what is built and what is intended is not worth reading.

<span class="tag shipped">shipped</span> in a tagged release · <span class="tag measured">measured</span> a number from a run, with its method · <span class="tag gated">gated</span> partly done, with the gap named · <span class="tag roadmap">roadmap</span> not built yet
