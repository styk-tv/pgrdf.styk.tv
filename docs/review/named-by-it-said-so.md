---
title: "“Named by — it said so”"
description: "One field in the agents panel labels the quality of its own evidence. It is the best detail in the interface, and the one most worth stealing."
order: 2
outline: [2, 2]
---

# “Named by — it said so”

<p class="page-q">Who is this agent, and how do you know?</p>

The agents panel lists what has connected over MCP. For each one it prints a name, a protocol date, a user agent, an address, a login state and a first-seen time.

And then, under the name, a second row:

```
name        claude-code 2.1.346
named by    it said so (clientInfo)
```

<figure class="shot">
  <a href="/console/6-1-mcp-panel.light.jpg" class="light-only" title="Full size"><img src="/console/6-1-mcp-panel.light.webp" alt="The MCP agents panel, showing one agent whose name carries a second field reading: named by, it said so (clientInfo)" width="960" height="542" loading="lazy" decoding="async"></a>
  <a href="/console/6-1-mcp-panel.dark.jpg" class="dark-only" title="Full size"><img src="/console/6-1-mcp-panel.dark.webp" alt="The MCP agents panel, showing one agent whose name carries a second field reading: named by, it said so (clientInfo)" width="960" height="542" loading="lazy" decoding="async"></a>
</figure>

## What that row is doing {#doing}

It is refusing to let a self-report pass as an identity.

An MCP client announces itself in `clientInfo`. Nothing verifies it. Any client can send any string, so the name in that panel is **a claim made by the thing being named**, and the console says so in the row beneath it, in four plain words.

<p class="lede">Almost every tool in existence prints the name and stops. This one prints the name and the epistemic status of the name.</p>

And it is a field with a vocabulary, not a one-off string. The other values it can take are **its User-Agent** and **its address only**, each shown in the warning colour — so the panel grades its own confidence in three steps, and uses colour to say when that confidence is low.

Notice what it is not doing, either. It does not hide the name until it can be verified, which would be useless — the name is the most practically helpful thing on the panel. It does not dress it up as an identity. It shows the useful thing and labels how much weight it will bear.

## The same move, three times, in three subsystems {#pattern}

This is not an isolated flourish. It is the house disposition, and it shows up at every layer of the stack:

| layer | the move |
|---|---|
| the engine | materialization freshness has a fourth state, [`unknown`](/lld/one-boolean-apart#states), for graphs whose history it cannot reconstruct — rather than guessing `current` or `stale` |
| the storage | a write that bypasses the engine's writers [marks the count unverified](/lld/counting-without-waiting#mark) rather than silently being wrong |
| the console | a name the client supplied is labelled as a name the client supplied |

Three independent pieces of software, one rule: **where the evidence is weaker than the statement, say which.**

The console's is the only one a human ever sees. That is what makes it the best detail in the interface — the others are correct, and this one is *legible*.

## The field beside it does the same thing {#login}

Directly underneath:

```
login       logins off: no sub
```

Not blank. Not `—`. Not `anonymous`, which would be a claim about the user. It says there is no subject **and why there is no subject**: logins are off, so no subject exists to report.

A blank field makes a reader wonder whether the system failed to find something. This one closes that question in four words, and in doing so documents the deployment's posture in the place where its consequence appears.

## What I would steal {#steal}

If you take one thing from this console into your own interface, take this pattern and nothing else.

For every displayed value, ask: **is this measured, derived, or reported to us?** Then, where the answer is "reported to us", print that beside it. It costs one line of chrome and one line of code, and it removes an entire class of confident wrongness downstream — the kind where someone builds on a value for months without ever asking where it came from, because the interface presented it with the same authority as everything else.

<p class="lede">The cost of this pattern is a few words. The cost of not having it is paid once, much later, by whoever trusted the wrong field.</p>

---

<p class="pager"><a href="/review/it-tells-you-what-it-hid">← It tells you what it hid</a> · <a href="/review/">The review</a> · <a href="/review/coverage-in-the-chrome">Coverage in the chrome →</a></p>
