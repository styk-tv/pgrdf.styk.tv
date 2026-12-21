---
title: "Two kinds of no"
description: "Every refusal on the pgRDF MCP surface is typed and carries a cure. The line that matters is not what was asked but who declined — because that is where the fix lives."
order: 17
outline: [2, 2]
---

# Two kinds of no

<p class="page-q">Something was refused. Who refused it?</p>

Every result on this surface carries two blocks: plain text for a person, and a
JSON document for an agent. Neither is a rendering of the other — the text is
not the JSON prettified, and the JSON is not the text parsed.

And before anything else: **a refusal is not a fault.** A fault means something
broke, and says nothing about your data or your request. A refusal is a
judgment — nothing you asked for happened, and here is the next move.
[The thirteen codes and the one branch that separates them →](/mechanics/refusal-or-fault)

## The line that matters {#line}

There are two kinds of refusal here. The line between them is **not** what was
asked — both kinds include asking for the wrong thing. It is **who declined**,
and therefore where the fix lives.

| | who declined | what it carries | dispatch on |
|---|---|---|---|
| **Policy refusal** | the server, by one of its own rules, before or around the engine | a policy name and a cure, in words | the policy name |
| **Engine refusal** | the database itself | an SQLSTATE and a cure | the code |

Both are typed. Both carry a cure. Both mean nothing happened.

## What the server declines {#policy}

| Kind | Raised by | The cure it hands back |
|---|---|---|
| **arguments** | an invalid or missing argument · an unknown graph · a SPARQL `UPDATE` sent to `pgrdf_query` | supply the argument; use `pgrdf_update` |
| **order** | validating before materializing · a materialization the engine reports as stale | `import → materialize → validate → checkpoint`; materialize again |
| **limits** | the call budget · the size of a source or an inline body · the engine's memory bound | narrow the query |
| **state** | busy · cancelled | wait, or re-issue |
| **admission** | a source whose `sha256` does not match the digest it was signed off with | the source is not the one that was approved |
| **posture** | a write on a read-only door · `/mcp` switched off · a host not allowed | the posture, and what would permit it |

The **order** row is the one worth sitting with, because it is where the two
sides meet. [The lifecycle is enforced](/console/mcp-writes#order), and asking
out of turn is refused with the correct order as the cure. But note the
division of labour: the server declines **on the engine's own record** of
whether the materialization is current, stamped at materialize time. The engine
supplies the evidence; the server does the declining. That is exactly why these
carry a policy name and no SQLSTATE.

It is the same fact [the pass that means nothing](/mechanics/empty-pass)
demonstrates, arriving early as a refusal instead of late as a misleading green
tick.

## What the database declines {#engine}

These arrive as SQLSTATEs, from PostgreSQL, about the state of the database:

| Code | What happened |
|---|---|
| `55P03` | the graph is locked — the cure names `unlock_graph` and the reason it needs |
| `22023` | an unknown reasoning profile, [refused rather than guessed](/console/mcp-writes#materialize) |
| `54000` | a truncated answer, refused because the call asked for `complete=true` |
| `2BP01` | `drop` over a graph holding inferred triples, without `cascade` |
| `55000` | `move` into a destination that is not empty |
| `0A000` | a SPARQL construct this engine cannot translate into SQL |

That last one is worth a sentence, because it is the one people meet by
surprise. `0A000 feature_not_supported` is not the engine declining to try — it
is the engine reporting, precisely, which piece of algebra had no translation,
so you can rewrite that piece rather than guess at the whole query.

## Why keep them apart {#apart}

Route both kinds identically and you have thrown away which side said no — and
with it, where the cure lives.

- A **policy** refusal is answered by changing the call, its order, or the door
  you are calling through.
- An **engine** refusal is answered by changing the state of the database.

An agent that cannot tell them apart will retry the one that needed a different
request, and rewrite the request that needed a different database. Both are
loops that do not terminate, and both look like the system being flaky rather
than the agent reading a signal it was given.

::: tip THE PRACTICAL SHAPE
Branch on `sqlstate` when it is present, and on the policy name when it is not.
The presence of the code is itself the first bit of routing information.
:::

[Failure as a routing decision →](/mechanics/typed-refusal)

---

<p class="pager"><a href="/console/mcp-conditional">← Tools whose write is a parameter</a> · <a href="/console/">All of the console</a></p>
