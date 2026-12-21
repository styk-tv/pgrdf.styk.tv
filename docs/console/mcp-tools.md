---
title: "Twenty-two tools"
description: "The pgRDF tool surface over MCP: what each tool does, which ones write, and what a refusal tells you."
order: 13
outline: [2, 2]
---

# Twenty-two tools

<p class="page-q">What can an agent actually ask for?</p>

Twenty-two tools, every name prefixed `pgrdf_`. All twenty-two are listed on every door; a read-only door does not hide the writes, it refuses them when they are called.

## The eight reads {#reads}

| Tool | What comes back |
|---|---|
| `pgrdf_status` | the door, the engine, what is connected |
| `pgrdf_graphs` | the graph inventory — asserted and inferred, lifecycle, locks |
| `pgrdf_profile` | the reasoning profiles the engine offers |
| `pgrdf_shapes` | the shapes graphs available to validate against |
| `pgrdf_query` | SPARQL `SELECT`, `ASK`, `CONSTRUCT`, `DESCRIBE` |
| `pgrdf_explain` | the algebra, and the SQL the engine would run |
| `pgrdf_export` | canonical N-Triples, asserted only |
| `pgrdf_fingerprint` | the graph's digests, and whether two graphs are the same graph |

Four of these deserve their detail.

**`pgrdf_query`** refuses `UPDATE` — that is `pgrdf_update`'s job, and the separation is the point. A query with no `GRAPH` clause runs against the union of all graphs. Asking for `complete=true` turns a truncated answer into a typed refusal, so a partial result can never be mistaken for the whole one.

**`pgrdf_explain`** runs nothing. It returns the parsed algebra and the SQL that would execute, which is how you find out what a query means before you spend anything on it. A clean parse is evidence, not proof.

**`pgrdf_export`** is byte-sorted canonical N-Triples, asserted triples only — inferred rows are left out because they re-derive. It also returns the engine's digests and checks the bytes it produced against the graph's manifest, so the export verifies itself.

**`pgrdf_fingerprint`** on one graph returns the manifest's three digests, each labelled with the method that produced it. Given another graph to compare against, it returns a verdict instead: **IDENTICAL** — the same bytes; **ISOMORPHIC** — the same canonical form, which is proof it is the same graph differently written; or **DIFFERENT**.

## The ten writes {#writes}

| Tool | What it does |
|---|---|
| `pgrdf_graph_create` | make a named graph |
| `pgrdf_import` | load RDF into one |
| `pgrdf_carve` | carve a subset out |
| `pgrdf_graph_op` | copy · move · clear · drop · unlock |
| `pgrdf_update` | SPARQL UPDATE |
| `pgrdf_derive` | CONSTRUCT, landing in an explicit destination graph |
| `pgrdf_materialize` | reason — `owl-rl` by default, or `rdfs` |
| `pgrdf_validate` | SHACL, and record the verdict on the graph's lifecycle |
| `pgrdf_checkpoint` | freeze a validated graph |
| `pgrdf_admit` | the whole lifecycle in one call |

`pgrdf_graph_op`'s `unlock` requires a reason. Unlocking a graph is a thing somebody decided to do, and the engine insists on knowing why.

`pgrdf_validate` is a write because validating records its verdict. The reading is kept, not just returned.

`pgrdf_materialize` refuses an unknown profile rather than falling back to one it recognises.

**`pgrdf_admit`** is the composite, and the order it runs is the order the server gives agents for everything else: one source — a local Turtle file or an `https` URL — an optional `sha256` check, then **import → materialize → validate → checkpoint**. It stops at the first refusal and hands back that stage's evidence, so a failure tells you how far it got. Pass `checkpoint=false` to stop before locking.

That order is not a convention. `validate` is gated on the engine's own materialization freshness — the reasons are on [the pass that means nothing](/mechanics/empty-pass).

## Three that write only on request {#conditional}

`pgrdf_backup`, `pgrdf_modules` and `pgrdf_sync` read by default and write only when asked:

- `pgrdf_backup` writes only with `action=restore`, and restores **beside** the original rather than over it. There is no argument that makes it overwrite.
- `pgrdf_modules` writes only with `load=true`.
- `pgrdf_sync` writes only with `import=true`.

On a read-only door all three still run, in their read form.

## And one that is not a read {#reload}

`pgrdf_reload` changes nothing, and it is not a read either. A compiled server cannot swap its code in place, so the call answers with a typed refusal that reports the version now running and whether the binary on disk is newer. To run a new build, restart.

## What a refusal tells you {#refusals}

Every result carries two blocks: plain text for a person, and a JSON document for an agent. Neither is a rendering of the other.

A refusal is not a fault, and **a fault is never a judgment**. There are two kinds of refusal, and they come from different places:

**Policy refusals** happen before the tool runs. A write on a read-only door is refused by naming the posture and the cure. There is no SQLSTATE, because the engine was never reached.

**Engine refusals** come from pgRDF itself and carry an SQLSTATE with a cure — `55P03` for a locked graph, `22023` for an unknown reasoning profile, `54000` for an answer that was truncated when completeness was required.

The distinction matters to anything automating against this. A policy refusal means *you are not allowed to do that here*; an engine refusal means *the database declined, and here is the code to dispatch on*. Routing them identically throws away the difference between asking in the wrong place and asking for the wrong thing.

<p class="go"><a href="/mechanics/typed-refusal">Why a typed refusal is a routing decision →</a></p>

---

<p class="pager"><a href="/console/mcp">← The door an agent comes through</a> · <a href="/console/">All of the console</a></p>
