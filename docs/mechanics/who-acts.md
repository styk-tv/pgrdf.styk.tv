---
title: "The code names who acts"
description: "Thirteen SQLSTATEs, and each one answers a different question: is the request wrong, the argument, the name, the state, the privilege, the data, or the engine?"
order: 11
outline: [2, 2]
---

# The code names who acts

<p class="page-q">Who has to do something about this?</p>

A refusal that only says *no* leaves the caller guessing. A refusal that says *no, and here is the kind of no it is* turns error handling into a lookup.

pgRDF's codes are chosen so that the code alone answers **who has to act**. Not what went wrong in the engine's internals — who, outside it, has a decision to make. <span class="tag shipped">shipped</span>

## The table, by who it points at {#table}

| code | the kind of no | who acts |
|---|---|---|
| `0A000` | a valid request the engine does not support | **the caller** — change the request |
| `42601` | the query does not parse | **the caller** — fix the query |
| `22023` | an invalid argument | **the caller** — fix the argument |
| `42704` | something named does not exist | **the caller** — fix the name, or create it |
| `42710` | it already exists | **the caller** — choose another name |
| `54000` | a configured limit was exceeded | **the caller or the operator** — narrow it, or raise the limit |
| `22P05` | a term holds a character PostgreSQL cannot store | **the data** — fix it upstream |
| `22021` | a stored term holds one pgRDF cannot emit | **the data** — reload the graph |
| `55000` | wrong state for this operation | **the operator** — change the state first |
| `55P03` | the graph is locked | **the operator** — unlock it, with a reason, or leave it alone |
| `42501` | missing privilege, or not the graph's owner | **the administrator** — grant it, or act as the owner |
| `2BP01` | dependent objects exist | **the caller** — pass `cascade`, or remove them |
| `XX000` | a defect — [with six named exceptions](/mechanics/refusal-or-fault#xx000) | **the maintainer** — report it |

Read the right-hand column on its own and the shape appears. Six of the thirteen point at the caller, who can usually act immediately and alone. Two point at the data, which means upstream. Three point at a human with authority — an operator or an administrator. One points at a limit, which is either. And one points away from you entirely.

## Why that grouping is the useful one {#grouping}

Because it is the grouping an automated caller can branch on without understanding anything about RDF.

- **Caller-fixable** — retry is worth trying, *once*, after a change. The message carries what to change: the parse position, the accepted profile values, the missing name.
- **Caller-unfixable but request-shaped** — `0A000` is the interesting one. The request is well formed and the engine simply does not do that. Retrying is pure cost. The move is a different plan, not a different attempt.
- **Needs authority** — `55P03`, `55000`, `42501`. No amount of cleverness gets past these, and that is the point: a lock, a state and a privilege are decisions somebody made deliberately. The correct behaviour is to stop and say which one, to whom.
- **Not about you** — `XX000`. Retry, then report, and include the query.

<p class="lede">An agent that branches four ways on the first two characters of a SQLSTATE is doing better triage than most human on-call rotations, and it costs one switch statement.</p>

## The part that matters for repeatability {#repeatable}

One change in **0.6.41** deserves its own paragraph, because it is about whether a refusal can be trusted at all.

Some query-path checks used to run **once per result row**. An unsupported request whose pattern happened to match nothing therefore *succeeded* — it never reached the row that would have refused it. The same request against a fuller graph failed.

That is the worst possible behaviour for anything automated: a request that works in development and refuses in production, with no change to the request. It is now refused whatever the graph holds.

<p class="behind"><span class="behind-k">read in the engine's own errors-and-diagnostics chapter</span> A refusal on the query path no longer depends on the data.</p>

A refusal you can only reproduce on some data is not a specification. A refusal you can reproduce on any data is.

## Match the code, never the prose {#match}

The engine states the rule plainly: **messages are written for people and may improve.** Codes are the contract; messages are the courtesy.

```js
// node-postgres — the shape of it, not a library
catch (e) {
  if (e.code === '55P03') { /* locked: escalate, the message names the unlock */ }
  if (e.code === '0A000') { /* unsupported: change plan, do not retry */ }
  if (e.code === '42704') { /* no such graph: distinct from an empty one */ }
  if (e.code === 'XX000') { /* a defect — unless its message names one of the six */ }
}
```

The same three lines exist for psycopg, pgx, tokio-postgres, JDBC and libpq, because none of this is pgRDF-specific machinery. It is the error channel PostgreSQL already had, used honestly.

---

<p class="pager"><a href="/mechanics/refusal-or-fault">← A refusal is not a fault</a> · <a href="/mechanics/">All the mechanics</a> · <a href="/mechanics/typed-refusal">Failure as a routing decision →</a></p>
