---
title: "One list, two doors"
description: "The console's calls panel shows every tool call interleaved — the ones its own pages made and the ones an agent made — because there is one call path and the list is what proves it."
order: 12
outline: [2, 2]
---

# One list, two doors

<p class="page-q">Does an agent really get the same thing I do?</p>

Every page on this site that talks about the MCP surface makes the same claim:
the interface and an agent go down **one call path**, so the same request
produces the same outcome and the same refusals either way.

That claim is cheap to make and almost never demonstrated. Here it is
demonstrated, because the console keeps one list and puts both doors in it.

<figure class="shot">
  <a href="/console/9-2-calls.light.jpg" class="light-only" title="Full size"><img src="/console/9-2-calls.light.webp" alt="The calls panel: every tool call, newest first, tagged API or MCP" width="960" height="542" loading="lazy" decoding="async"></a>
  <a href="/console/9-2-calls.dark.jpg" class="dark-only" title="Full size"><img src="/console/9-2-calls.dark.webp" alt="The calls panel: every tool call, newest first, tagged API or MCP" width="960" height="542" loading="lazy" decoding="async"></a>
</figure>

The last 40 calls, newest first. For each one: the tool, which door it came
through, how long it took, and a light for running, done, refused or fault.

## What the interleaving tells you {#interleave}

Read the picture as a transcript rather than a dashboard. `query` through
`API`. `query` through `API`. `graph_op` through **`MCP`**. More `query`
through `API`. Then `validate` through `MCP` at 2,079 ms, `import` through
`MCP`, `graph_create` through `MCP`.

Two different callers, working on the same database, at the same time, in one
column — and the only thing distinguishing their entries is a tag saying where
each arrived from. Not a different format, not a different latency column, not
a separate pane for the machines.

<p class="behind"><span class="behind-k">pgRDF behind it</span> Each row is one call to pgRDF's public SQL surface. <code>validate</code> at 2,079 ms against <code>query</code> at 6–66 ms is not overhead in the door — it is what the two operations cost.</p>

## Why one list is a design decision {#why}

The obvious alternative is two lists: a request log for the API and an agent
log for MCP. Most systems do that, because the two usually *are* two
implementations.

Here they are not, and the single list is how you can tell. A separate agent
log would be perfectly consistent with the interface and the MCP surface being
two code paths kept approximately in step — which is the normal arrangement,
and the normal source of the bug where an agent gets a slightly different
answer, or a refusal the interface would not have given.

<p class="lede">You cannot show two things are the same by describing them twice. You show it by having one place where both appear and finding no seam.</p>

## What it is good for {#use}

**Watching an agent work.** An agent holding a connection is otherwise
invisible. Here its calls appear as it makes them, in order, with their
timings, beside your own.

**Telling slow from stuck.** The light distinguishes running from done. A call
that has been running for a while is a different problem from one that
finished badly, and the list separates them without you having to guess.

**Telling refused from fault.** These are [not the same
event](/mechanics/refusal-or-fault) and they get different lights. A column of
refusals is an agent using the tools wrongly; a fault is something to report.
Rolling the two into "error" would destroy exactly the distinction that tells
you which.

**Reconstructing what happened.** Forty calls is not an audit trail and is not
meant to be. It is enough to answer *what did it just do*, which is the
question you actually have when something looks wrong.

## The honest limits {#limits}

- forty calls, in memory, newest first — a restart empties it;
- it records that a call happened, not what it returned;
- and it is per console process, so two consoles on one database each see only
  their own traffic.

Like [the agent register](/console/mcp-agents#limits), it is an instrument for
*what is happening now* rather than a record of what has ever happened. The
useful thing about it is not its completeness. It is that there is only one of
it.

---

<p class="pager"><a href="/console/mcp-agents">← Agents</a> · <a href="/console/">All of the console</a> · <a href="/console/mcp">The door an agent comes through →</a></p>
