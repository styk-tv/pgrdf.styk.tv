---
title: "A refusal is not a fault"
description: "Both arrive as errors. One is a judgment about your request, the other is a defect in the engine. Telling them apart is the first branch of any agent's error handling."
order: 10
outline: [2, 2]
---

# A refusal is not a fault

<p class="page-q">Something came back as an error. Is it about me?</p>

Two things arrive down the same channel and are not remotely the same thing.

A **refusal** is a judgment. Nothing you asked for happened, the engine knows exactly why, and there is a next move. A **fault** is a defect: something broke, and it tells you nothing about your data or your request. Treating the second like the first sends an agent off to fix a request that was never wrong.

So the first branch is: *which of these is it?*

<ErrorTriage />

## The branch exists because of one code {#xx000}

For twelve of the thirteen codes the answer is immediate. `0A000`, `42601`, `22023`, `42704`, `42710`, `54000`, `22P05`, `22021`, `55000`, `55P03`, `42501` and `2BP01` are refusals, every time. The engine reports through standard PostgreSQL mechanisms, so every driver in every language reads them without a pgRDF-specific library. <span class="tag shipped">shipped</span>

`XX000` is the one that needs a second question. It means *a pgRDF defect, report it* — **except** for a short list of deliberate refusals that the engine documents by the start of their message. There are six of them, and they are refusals in every sense except the code they travel under.

That is the entire tree. One list, read once, and every error after it sorts itself.

## Why they are not all the same code yet {#history}

Because the codes were earned, not designed up front.

On the query path — `sparql`, `construct`, `describe`, `sparql_sql`, `sparql_parse` — unsupported SPARQL used to arrive as `XX000`. Since **0.6.41** every deliberate refusal there carries one of the proper codes, and an `XX000` from those functions now genuinely means a state the engine should never be in. The six exceptions all sit *outside* the query path.

<p class="behind"><span class="behind-k">read in the engine's own errors-and-diagnostics chapter</span> The guide lists the six by the start of their message and says to treat any other <code>XX000</code> as a defect.</p>

A code may still move: the no-target refusal is a candidate for `22023` in some later release. Which is the argument for reading [what the code is telling you to do](/mechanics/who-acts) rather than memorising the number.

## What this buys an agent {#agent}

A caller that cannot tell a refusal from a fault has exactly one strategy available: retry, and then give up. It cannot do better, because it does not know whether the problem is its own.

A caller that *can* tell has four:

- **fix and retry** — the message names the position, the accepted values, or the missing name
- **change course** — the request is valid and unsupported; no amount of retrying changes that
- **escalate with a reason** — a lock, a privilege, a state; a person has to decide
- **report** — a defect, which is the one case where retrying is genuinely all you can do, and where somebody needs the query

<p class="lede">Four branches instead of one. That is the difference between an agent that recovers and an agent that stalls, and it is bought entirely by the error being typed.</p>

## Match on the code, not the message {#match}

The engine says this itself, and it matters most for automation: **messages are written for people and may improve.** A handler that pattern-matches prose breaks the first time somebody makes an error message clearer.

The six `XX000` exceptions are the deliberate exception to that rule, and they are matched by the *start* of the message precisely because they have no code of their own to match on yet.

---

<p class="pager"><a href="/mechanics/the-loop">← The loop, and where it stops</a> · <a href="/mechanics/">All the mechanics</a> · <a href="/mechanics/who-acts">The code names who acts →</a></p>
