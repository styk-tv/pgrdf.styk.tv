---
title: "Run a query here"
description: "SPARQL over a real RDF graph, answered by WebAssembly in your own browser. No server, no database, no account."
order: 4
outline: [2, 2]
---

# Run a query here

<p class="page-q">What if the documentation could answer?</p>

Everything below runs in this tab. There is no server behind it, no database, and nothing is sent anywhere — the graph is a file on this origin, and the engine answering is WebAssembly in a worker thread.

<RunHere />

## What you are querying {#graph}

A small graph about ten people and five projects, which is the same graph the other figures on this site describe. It exists twice:

**As written** — 78 triples. What somebody actually typed.

**After OWL 2 RL** — 124 triples. The same file plus everything that follows from it: every person is also a `foaf:Person` and a `foaf:Agent`, every `worksOn` has a matching `staffedBy`, every `knows` points both ways.

Switch between them and run the same query twice. These are the answers, measured in this browser:

| the same query | as written | after OWL 2 RL |
|---|---|---|
| everyone the graph calls a `foaf:Person` | **0 rows** | **10 rows** |
| who Apollo is `staffedBy` | **0 rows** | **3 rows** |
| `COUNT(*)` over everything | 78 | 124 |

Nobody typed a `staffedBy` triple and nobody typed `a foaf:Person`. Both answers were derived — one from an inverse property, the other from a subclass chain. Against the graph as written the query is not *wrong*: it is answered correctly, and the correct answer is nothing.

That is the entire argument for materialization, and it is two clicks rather than three paragraphs.

## How fast, and why the first one is slower {#speed}

A warm query over this graph comes back in **under a millisecond** <span class="tag measured">measured</span> — 0.7 ms for the `staffedBy` query on the closure, in a headless Chromium on a laptop.

The first query of a session takes **20-odd milliseconds**, because that one pays for the WebAssembly module compiling and the graph parsing. Everything after it is just the engine. The gap is real, and quoting the warm number without the cold one would be exactly the kind of benchmark this site is meant to be against.

These are browser numbers over 124 triples. They say nothing about pgRDF on a real corpus and are not offered as if they did.

## Why this is on a documentation site {#why}

Because a claim you can check is different in kind from a claim you have to accept.

The rest of this site tells you that reasoning adds facts and that an empty answer is still an answer. Here you can make both happen and watch the row count change. If the figures elsewhere were wrong, this page would disagree with them.

<p class="go"><a href="/mechanics/what-reasoning-added">See which facts reasoning added, and why →</a></p>

## This is not pgRDF {#not-pgrdf}

It is important to be exact about what just answered you.

pgRDF is a PostgreSQL extension. It is not running in your browser and could not be — it is a compiled Rust extension that lives inside a database process. What answered is **ontosys**, a separate library that carries an RDF store and a SPARQL engine compiled to WebAssembly. <span class="tag shipped">shipped</span>

They agree because SPARQL is a specification rather than a product. The same query against a real pgRDF database returns the same rows, which is the whole reason standards are worth the trouble.

What this page cannot show you is everything pgRDF does *beyond* the standard: the materialization you are seeing the results of was computed ahead of time and shipped as a file, not derived here. SHACL validation, the lifecycle, the typed refusals — those need the database.

## Where the graph goes {#storage}

The first visit fetches the graph over the network. After that it is written to your browser's **origin private file system** — a sandboxed store, visible only to this site, that survives a reload and a closed tab.

So a second visit reads from your own disk and the network is never touched. The panel says which happened, and *forget what is stored* empties it.

Nothing about you is in there. The only thing stored is a public file you could have downloaded yourself.

---

<p class="pager"><a href="/mechanics/">All the mechanics</a> · <a href="/mechanics/what-reasoning-added">Facts you did not write →</a></p>
