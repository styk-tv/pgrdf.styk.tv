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

`pgrdf_validate` is a write because validating records its verdict. The reading is kept, not just returned — and it is the tool that does the most work beyond passing a call through. It refuses out of turn first, then calls the engine with strict checking on, then runs **its own SPARQL count** of the nodes the shapes' class targets would select. If the engine says conforms while that count is zero and no other kind of target is declared, the run is reported **VACUOUS** and is *not* advanced to validated — so `pgrdf_checkpoint` cannot follow it. Only a real pass moves a graph forward. [What that guard does and does not see →](/mechanics/empty-pass#vacuous-verdict)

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

First, a refusal is not a fault. **A fault means something broke, and it says nothing about your data or your request.** A refusal is a judgment: nothing you asked for happened, and here is the next move.

There are two kinds of refusal. The line between them is not *what* was asked — both kinds include asking for the wrong thing — but **who declined**, and therefore what you dispatch on.

| | who declined | what it carries | dispatch on |
|---|---|---|---|
| **Policy refusal** | the console, by one of its own rules, before or around the engine | a policy name and a cure — the next move, in words | the policy name |
| **Engine refusal** | the database itself | an SQLSTATE and a cure | the code |

Both are typed. Both carry a cure. Both mean nothing happened.

### What the console declines {#policy}

| Kind | Raised by | The cure it hands back |
|---|---|---|
| **arguments** | an invalid or missing argument · an unknown graph · a SPARQL `UPDATE` sent to `pgrdf_query` | supply the argument; use `pgrdf_update` |
| **order** | validating before materializing · a materialization the engine reports as stale | `import → materialize → validate → checkpoint`; materialize again |
| **limits** | the call budget · the size of a source or an inline body · the engine's memory bound | narrow the query |
| **state** | busy · cancelled | wait, or re-issue |
| **admission** | a source whose `sha256` does not match the digest it was signed off with | the source is not the one that was approved |
| **posture** | a write on a read-only door · `/mcp` switched off · a host not allowed | the posture, and what would permit it |

The **order** row is the one worth sitting with. The lifecycle is not a convention the documentation recommends — it is enforced, and asking out of turn is refused with the correct order as the cure. Note who is refusing: the console declines, **on the engine’s own record of whether the materialization is current**, stamped at materialize time. The engine supplies the evidence; the console does the declining — which is why these carry a policy name and no SQLSTATE.

It is the same fact [the pass that means nothing](/mechanics/empty-pass) demonstrates, arriving early as a refusal instead of late as a misleading green tick.

### What the database declines {#engine}

`55P03` a locked graph · `22023` an unknown reasoning profile · `54000` a short answer refused because `complete=true` was asked for.

### Why keep them apart {#apart}

Routing both kinds identically loses which side said no — and so where the cure lives. A policy refusal is answered by changing the call, its order, or the door you are calling through. An engine refusal is answered by changing the state of the database. An agent that cannot tell them apart will retry the one that needs a different request, and rewrite the request that needed a different database.

<p class="go"><a href="/mechanics/typed-refusal">Why a typed refusal is a routing decision →</a></p>

---

<p class="pager"><a href="/console/mcp">← The door an agent comes through</a> · <a href="/console/">All of the console</a></p>
