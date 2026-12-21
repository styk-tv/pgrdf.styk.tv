---
title: "What changes state, and in what order"
description: "The ten write tools on the pgRDF MCP surface. The lifecycle they move a graph through is enforced by the server, not recommended by the documentation."
order: 15
outline: [2, 2]
---

# What changes state, and in what order

<p class="page-q">What can an agent actually change, and what stops it changing things in the wrong order?</p>

Ten of the [twenty-two tools](/console/mcp-tools) write.

| Tool | What it does |
|---|---|
| `pgrdf_graph_create` | make a named graph — idempotent, creates the backing partition |
| `pgrdf_import` | load RDF into one, from content, a local file, or an `https` URL |
| `pgrdf_carve` | [carve a subgraph out](/mechanics/watch-it-carve) by predicate or by neighbourhood |
| `pgrdf_graph_op` | copy · move · clear · drop · unlock |
| `pgrdf_update` | SPARQL `UPDATE` |
| `pgrdf_derive` | `CONSTRUCT`, landing in an explicit destination graph |
| `pgrdf_materialize` | reason — `owl-rl` by default, or `rdfs` |
| `pgrdf_validate` | [SHACL](/mechanics/watch-it-judge), and record the verdict |
| `pgrdf_checkpoint` | freeze a validated graph |
| `pgrdf_admit` | the whole lifecycle in one call |

## The order is enforced {#order}

**import → materialize → validate → checkpoint.**

That is not a convention the documentation suggests and hopes you follow. Ask
for a stage out of turn and the call is refused, with the correct order handed
back as the cure.

The interesting part is *who* refuses, and on what evidence. `pgrdf_validate`
is gated on the **engine's** record of whether the graph's materialization is
current — a fact the database stamped at materialize time, not a ledger the
server keeps for itself. The engine supplies the evidence; the server does the
declining. Which is why this arrives as a [policy
refusal](/console/mcp-refusals#policy) carrying a policy name, and not as an
SQLSTATE.

[Why validating before you reason is wrong rather than merely untidy →](/mechanics/validate-after-reasoning)

## `pgrdf_import` — admission by digest {#import}

A source arrives as content, a local file path, or an `https` URL, and in all
three cases **this process** reads or fetches it. The database never fetches
anything and its host filesystem is never read.

The argument worth building a habit around is `expect_sha256`: content-addressed
admission over the source's exact bytes. It is the plain `sha256sum` of the
file, and anything that does not hash to it is refused before a triple is
parsed.

That turns "load the approved ontology" from a sentence about intent into a
check. A source that has been edited, truncated, or swapped since it was signed
off does not load — not because somebody noticed, but because the bytes do not
match.

The source travels as one statement; it does not stream. Size and elapsed time
come back in the report, and the load report distinguishes `triples_read` from
`triples_stored`, because a graph is a set and a triple it already holds is
read and not stored again.

## `pgrdf_materialize` — and the profile it will not guess {#materialize}

Forward-chaining entailment into the same graph: `owl-rl` by default, `rdfs` if
you ask. An unknown profile name is **refused** (`22023`) rather than quietly
resolved to whichever one the server recognises.

That is worth noticing as a design stance. Falling back to a known profile
would make a typo in a config file produce a graph reasoned under rules nobody
chose, and nothing downstream would ever reveal it. The refusal costs one round
trip and removes the entire class of problem.

Materializing records the freshness fact that `validate` later gates on.

## `pgrdf_validate` — the tool that does the most {#validate}

It writes because validating **records its verdict**: the reading is kept on the
graph's lifecycle, not merely returned to the caller.

It is also the tool that does the most work beyond passing a call through. In
order, it:

1. refuses if the lifecycle or materialization freshness is wrong;
2. calls the engine with strict checking on, and passes the engine's report
   payload through **verbatim** — frozen, not re-rendered;
3. runs **its own SPARQL count** of the nodes the shapes' class targets would
   select.

If the engine says `conforms` while that count is zero and no other kind of
target is declared, the run is reported **VACUOUS** — and is *not* advanced to
validated, so `pgrdf_checkpoint` cannot follow it. Only a real pass moves a
graph forward.

It does not move one backward either. A VACUOUS run **does not undo an earlier
`validated`**: a graph that was genuinely judged yesterday stays judged, and
today's empty run simply fails to add anything. The guard withholds an advance;
it does not retract a verdict it had no part in. Those are different powers,
and a guard that quietly held the second one would be a guard that could
invalidate real work by being pointed at the wrong shapes graph.

[The pass that means nothing](/mechanics/empty-pass) · [and where that guard's count stops](/mechanics/vacuous-verdict)

## `pgrdf_graph_op` — unlocking requires a reason {#graph-op}

Five operations behind one tool: `copy`, `move`, `clear`, `drop`, `unlock`.
Three of them have edges worth knowing.

- **copy** replaces the destination by default. The engine's own `copy_graph`
  *appends* and carries inferred rows along, so the tool clears first unless you
  pass `append`.
- **move** requires an empty destination, and refuses (`55000`) otherwise.
- **drop** refuses (`2BP01`) over a graph holding inferred triples unless you
  pass `cascade`.

And `unlock` requires a `reason`. Not a flag — a sentence. Unlocking a graph is
something a person decided to do, and the engine insists on knowing why before
it will let the decision through. Both reasons, the lock's and the unlock's, are
kept in the act record.

## `pgrdf_admit` — the lifecycle as one call {#admit}

The composite. One source, an optional `sha256` check, then import →
materialize → validate → checkpoint, in that order.

It **stops at the first refusal and hands back that stage's evidence**, so a
failure tells you how far it got and what declined. Pass `checkpoint=false` to
run everything up to the freeze and stop there.

This is the shape an agentic loop wants: one call, a typed outcome, and enough
in the refusal to decide whether to fix the source, re-derive, or escalate —
which is [the loop](/mechanics/the-loop) with the stages collapsed into a single
round trip.

---

<p class="pager"><a href="/console/mcp-reads">← What you can learn without touching anything</a> · <a href="/console/mcp-conditional">Tools whose write is a parameter →</a></p>
