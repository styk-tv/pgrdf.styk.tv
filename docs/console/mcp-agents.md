---
title: "Agents"
description: "The console keeps its own register of who has called it over MCP, because the transport is stateless and will not tell it. Each agent's card says how confident the name is."
order: 6
outline: [2, 2]
---

# Agents

<p class="page-q">Who is using my database through MCP, and how sure is the console about the answer?</p>

## The panel {#mcp-panel}

<figure class="shot">
  <a href="/console/6-1-mcp-panel.light.jpg" class="light-only" title="Full size"><img src="/console/6-1-mcp-panel.light.webp" alt="The MCP panel" width="960" height="542" loading="lazy" decoding="async"></a>
  <a href="/console/6-1-mcp-panel.dark.jpg" class="dark-only" title="Full size"><img src="/console/6-1-mcp-panel.dark.webp" alt="The MCP panel" width="960" height="542" loading="lazy" decoding="async"></a>
</figure>

It does three things: it throws the switch that turns `/mcp` on and off while
the console is running, it hands you the URL and a ready-made registration
line, and it lists who has called. The head states which way the switch is
set rather than repeating a count that is already below it — [a finding this
site raised and the console
fixed](/review/where-it-asks-a-lot#agents).

<p class="behind"><span class="behind-k">pgRDF behind it</span> <a href="/console/by-capability#mcp">pgRDF's tools over MCP</a> — <code>MCP: pgrdf_status, pgrdf_graphs, pgrdf_query, pgrdf_shapes, pgrdf_explain …</code></p>

## Why there is a register at all {#why}

[The transport is stateless](/console/mcp#stateless). No session is issued, so
nothing in the protocol carries an identity from one call to the next. If the
console wants to be able to answer *who has been here*, it has to keep that
answer itself.

So it does, in memory: up to 256 agents, emptied by a restart. Two numbers,
under two labels, each carrying its own scope: **seen since the console
started**, and **agents active in the last five minutes**. That is deliberately a weak
promise. It is **an observation of current traffic, not an account system** —
there is nothing to administer, nothing to revoke, and nothing that survives
the process.

Which is the right shape for the question being asked. The question is not
*who is authorised* — [that is the door's job](/console/mcp#access), and it is
answered before anything reaches the register. The question is *what is
actually talking to this database right now*, and a volatile list is a
perfectly good instrument for it.

## How an agent gets its name {#naming}

This is the part worth reading slowly, because the panel is careful here in a
way most dashboards are not.

An MCP client is **supposed** to introduce itself: the protocol has a
`clientInfo` field carrying a name and a version. Many clients send it. Some
send nothing. Nothing in the transport makes it true.

So the console takes the best name available and then **says which one it
took**:

| What the card says | Where the name came from | How much it is worth |
|---|---|---|
| it said so (`clientInfo`) | the client's own introduction | a claim, unverified |
| its User-Agent | the HTTP header | a weaker claim, also unverified |
| its address only | nothing was offered | not a name at all |

None of the three is authentication. The distinction being drawn is not
*trusted* versus *untrusted* — it is **how far from the evidence the label
is**. A panel that printed all three identically would be inventing confidence
it does not have, and the one case where that matters is the one case you
actually care about: an unfamiliar name in the list.

When [logins are on](/console/mcp#access), the login's subject appears
alongside, and that one *is* checked. The card shows both rather than
collapsing them, because they answer different questions — the subject says
who was let in, the client name says what software is holding the connection.

## What a card holds {#card}

For each agent:

- **name and version**, and the line above saying what that rests on
- the **protocol revision** it negotiated
- its **address**, and the **login subject** when logins are on
- **first seen** and **last seen**
- **requests**, **in flight**, **refused**, **cancelled**, **faults**
- **the tools it called**

Those five counters are the useful part, and they are five rather than two on
purpose. *Refused* and *faults* are [not the same
event](/mechanics/refusal-or-fault) — a refusal is the surface working
correctly and saying no, a fault is something broken — so an agent collecting
refusals is misusing the tools, while an agent collecting faults is a bug
report. Rolling both into "errors" would hide exactly the difference that
tells you which of the two you are looking at.

*Cancelled* is separate again: [the client withdrew, or its connection
dropped](/console/mcp#stateless). That is neither a refusal nor a fault, and in
an agentic workload it is ordinary.

*In flight* is the only live number on the card. It is how you tell a stuck
call from a finished one.

## Registering a client {#register}

The panel gives you the URL and a line to paste:

```bash
claude mcp add --transport http pgrdf http://127.0.0.1:3303/mcp
```

<p class="behind"><span class="behind-k">measured</span> On 2026-12-17, Claude Code 2.1.348 connected through a user-scope registration and called <code>pgrdf_status</code>. It appeared in this panel named from its own <code>clientInfo</code>. <span class="tag measured">measured</span></p>

## What the list cannot tell you {#limits}

Worth stating plainly, because a list of names invites more trust than it has
earned:

- a name is a claim unless a login subject sits beside it;
- the list is empty after a restart, so absence means nothing;
- 256 is a cap, not a total;
- and an agent that has done nothing for ten minutes looks identical to one
  that has gone away forever, because the transport gives the console no way
  to tell those apart.

The register is honest about all four. That is the whole reason it is worth
reading.

---

<p class="pager"><a href="/console/mcp-refusals">← Two kinds of no</a> · <a href="/console/">All of the console</a> · <a href="/console/getting-around">Getting around →</a></p>
