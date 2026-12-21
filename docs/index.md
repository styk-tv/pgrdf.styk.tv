---
title: Run anything at what it is supposed to mean
description: pgRDF keeps the meaning — the classes, the rules, the shapes — inside PostgreSQL, beside the data it describes. A Rust extension for RDF, SPARQL, SHACL and OWL 2 RL reasoning.
aside: false
pageClass: pg-landing
---

<p class="lp-meta">pgRDF 0.6.44 · Rust · pgrx · PostgreSQL 18 · RDF · SPARQL 1.1 · SHACL Core · OWL 2 RL · MIT</p>

# Run anything at what it is <span class="hl">supposed to mean</span>

<hr class="lp-rule">

<p class="lp-lede">pgRDF keeps the meaning — the classes, the rules, the shapes — inside PostgreSQL, beside the data it describes. Send a graph at it and two things come back: everything that follows from what you sent, and a typed set of directions to wherever it diverges. Neither one is a pass mark.</p>

<div class="lp-claims">
  <div class="lp-claim">
    <p class="lp-claim-h">Meaning sits beside the data.</p>
    <p>The classes, the rules and the shapes are rows in the same database as the facts they describe. Reasoning and validation are function calls on a connection you already have, not a round trip to a second service. <a href="/lld/">How it is built</a>.</p>
  </div>
  <div class="lp-claim">
    <p class="lp-claim-h">Failure arrives typed.</p>
    <p>Every validation result names a focus node, a path, a value, and a constraint component drawn from a closed set. Handling it is a <code>CASE</code> over a vocabulary rather than a reading exercise. <a href="/mechanics/typed-refusal">Watch a report route itself</a>.</p>
  </div>
  <div class="lp-claim">
    <p class="lp-claim-h">Counted, not claimed.</p>
    <p>SHACL Core: 98 of 98 W3C tests, in all three validation modes, graded on the <code>sh:conforms</code> verdict. Every number here carries the run it came from and what that run assumed. <a href="#true-today">What is true today</a>.</p>
  </div>
  <div class="lp-claim">
    <p class="lp-claim-h">Checked by a second engine.</p>
    <p>Each figure re-asks its own question in a Web Worker, against an independent RDF engine compiled to WebAssembly and served from this site. If your browser disagrees with the printed answer, the figure says so. <a href="/mechanics/watch-it-reason">Watch it read three triples</a>.</p>
  </div>
</div>

<p class="lp-acts">
  <a class="lp-btn is-primary" href="/mechanics/">Operate the mechanics</a>
  <a class="lp-btn" href="/console/">The console, pictured</a>
  <a class="lp-btn" href="/v0.6/tour">Ten-minute tour</a>
</p>

<p class="lp-status"><span class="lp-dot"></span> WebAssembly: ontosys 0.22.4, served from this site — it loads when the first figure asks, and not before.</p>

## Watch it reason {#reason}

Three triples go in. None of them says Alice is a person; one says she is an engineer, and another says engineers are people. The reasoner is not looking anything up — it is applying one rule until applying it again changes nothing, and the round where nothing changes is the answer.

Step through it. At every step the figure re-asks the question in your browser and reports whether it got the same rows.

<WatchItRead />

<p class="go"><a href="/mechanics/watch-it-reason">The full page on this figure →</a> · <a href="/mechanics/closure-is-a-fixpoint">Why the fixpoint is the answer →</a></p>

## A conforming graph is silent {#failure}

The usual pitch for an ontology stack is compliance: write OWL, write SHACL, run the checker, collect a tick. It sounds like paperwork because, framed that way, it is.

Conformance tells you only that nothing you thought to ask about went wrong. It is the least informative answer the system can give. A failing graph speaks, and it speaks in structure rather than prose — every result carries where it happened, which path it took, **what kind of wrong it is**, and the evidence. That third field is a type from a closed set, and each type implies a different next move.

That matters more than it did, because the thing reading the report is increasingly not a person. An agent cannot act on *validation failed*. It can act on a named constraint component at a named path on a named node.

<WatchItJudge />

<p class="go"><a href="/mechanics/typed-refusal">A report is a list of reasons →</a> · <a href="/mechanics/empty-pass">When a pass means nothing was looked at →</a></p>

## It is a SQL function call {#sql}

Every operation is a function call, so any PostgreSQL client already works with it — psql, your ORM, a notebook, an agent holding a connection string. There is no new protocol and no second daemon to keep alive.

```sql
CREATE EXTENSION pgrdf;

SELECT pgrdf.parse_turtle($$
  @prefix ex: <http://example.org/> .  @prefix foaf: <http://xmlns.com/foaf/0.1/> .
  ex:alice a ex:Engineer .  ex:Engineer rdfs:subClassOf foaf:Person .
$$, pgrdf.graph_id('http://example.org/people'));

SELECT pgrdf.materialize('people', profile => 'owl-rl');   -- what follows
SELECT pgrdf.validate('people', 'shapes');                 -- where it diverges
```

<p class="go"><a href="/mechanics/sparql-becomes-sql">Watch SPARQL become SQL →</a> · <a href="/v0.6/operations/install">Install →</a></p>

## Three ways in {#ways-in}

<ul class="cards">
<li class="card"><a href="/mechanics/"><span class="card-k">Show me how it behaves</span><span class="card-t">Mechanics</span><span class="card-n">figures you can operate, each one live</span></a></li>
<li class="card"><a href="/console/"><span class="card-k">Show me the interface</span><span class="card-t">The console</span><span class="card-n">25 parts, pictured, with the engine behind each</span></a></li>
<li class="card"><a href="/lld/"><span class="card-k">Show me the inside</span><span class="card-t">How it is built</span><span class="card-n">dictionary, hexastore, planner, fixpoint</span></a></li>
<li class="card"><a href="/v0.6/tour"><span class="card-k">Let me read the manual</span><span class="card-t">Reference</span><span class="card-n">install, tour, every function</span></a></li>
</ul>

## What is true today {#true-today}

| | |
|---|---|
| RDF, SPARQL 1.1, named graphs, SPARQL Update | <span class="tag shipped">shipped</span> |
| OWL 2 RL and RDFS materialization, with graph diff | <span class="tag shipped">shipped</span> |
| SHACL Core — 98 of 98 W3C tests, in all three validation modes, graded on the `sh:conforms` verdict | <span class="tag measured">measured</span> |
| SHACL-SPARQL — 23 tests vendored; 10 gated, 13 measured against open issues | <span class="tag gated">gated</span> |
| PostgreSQL 18, built and released by CI with SLSA build provenance | <span class="tag shipped">shipped</span> |
| Every figure on this site re-asks its question in your browser, against a second engine | <span class="tag measured">measured</span> |

Current release **v0.6.44** · MIT · written in Rust with `pgrx`. The project publishes one artifact, an attested `pgrdf-bundle`, which you can verify offline before you install it.

<p class="go"><a href="/v0.6/operations/install">Install →</a> · <a href="https://github.com/styk-tv/pgRDF/blob/main/LATEST.md">Artifacts and digests →</a></p>

## How this site states things {#claims}

Every figure and number here says what it rests on, because a documentation site that cannot distinguish between what is built and what is intended is not worth reading.

<span class="tag shipped">shipped</span> in a tagged release · <span class="tag measured">measured</span> a number from a run, with its method · <span class="tag gated">gated</span> partly done, with the gap named · <span class="tag roadmap">roadmap</span> not built yet
