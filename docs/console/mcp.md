---
title: "The door an agent comes through"
description: "The console serves an MCP endpoint over streamable HTTP from the same binary that serves the interface. One call path, two faces."
order: 12
outline: [2, 2]
---

# The door an agent comes through

<p class="page-q">How does something that is not a person reach the database?</p>

Through the same door you do.

The console is one binary. It serves the interface, a small JSON API, and an MCP endpoint at `<console origin>/mcp` — and the agent's call and the interface's call go down **one call path**. The same request produces the same outcome and the same refusals either way, and both show up in one list of calls.

::: info ONE DOOR, TWO FACES
An agent gets the whole lifecycle by name. The interface shows the part a person reads and judges with, through the same calls. They are not two implementations kept in step — they are one implementation seen from two sides.

Worth being exact about the asymmetry: the interface runs query and explain throughout, materialize in the workbench, and validate in the shapes panel. Import, checkpoint, admit, carve, derive, graph operations, update, backup, modules and sync have **no interface today**. An agent can do more than a person can click.
:::

## Connecting {#connect}

```bash
claude mcp add --transport http pgrdf http://127.0.0.1:3303/mcp
```

The port is a setting. The binary's own default is 3301; the container image and the usual local run use 3303. The listening address is a setting too, and defaults to loopback.

<p class="behind"><span class="behind-k">measured</span> On 2026-12-17, Claude Code 2.1.348 connected through a user-scope registration and called <code>pgrdf_status</code>. The console's own panel counted it. <span class="tag measured">measured</span></p>

## The transport {#transport}

MCP **streamable HTTP**, built on the official MCP Rust SDK (rmcp 3.12).

A client POSTs JSON-RPC to `/mcp` and gets JSON back. One message may be up to 4 MB. If the client asked for progress — it sent a `progressToken` — the answer comes back as an event stream instead, so each step arrives before the result.

`GET /mcp` answers **405**. There is no server-initiated stream, and that is deliberate rather than missing.

It negotiates five protocol revisions — 2024-11-05, 2025-03-26, 2025-06-18, 2025-11-25 and 2026-07-28 — the newest of which drops `initialize` altogether. The SDK does the negotiation.

## It is stateless, and that has a price {#stateless}

No session id is issued. Every request stands alone.

A client does not have to carry anything extra for this: it sends what the protocol already asks per request, and the SDKs do that for you. The cost lands elsewhere, and it is worth naming rather than discovering:

- **No server-initiated stream.** The server cannot push; it can only answer.
- **No resumption.** A dropped call is gone, not resumable.
- **Cancellation is best-effort.** `notifications/cancelled` stops the call in flight carrying that request id — but only when exactly one call has it. Without sessions two clients can pick the same id, and in that case neither is guessed at. A client that simply disconnects also cancels its call.

Because there are no sessions, the console keeps its own register of who has called. An agent there is a **principal plus a client name**: the principal is the login's subject when logins are on, otherwise the caller's address; the name comes from the client's own `clientInfo`. The register lives in memory, holds up to 256 agents, and starts empty after a restart — it is an observation of current traffic, not an account system.

<p class="go"><a href="/console/mcp-agents">See the panel that shows it →</a></p>

## Who is allowed in {#access}

Two postures. Loopback, or OAuth when you turn logins on.

**Logins off — the default.** The console answers only to loopback host names: `localhost`, `127.0.0.1`, `::1`. Anything else gets **403, host not allowed**, on every route and not only on `/mcp`. That is a DNS-rebinding guard, and the SDK checks the `Host` header again as a second fence. A setting adds names for running behind a proxy. In this posture the console refuses to start on a non-loopback address at all, unless the door is read-only *and* remote listening has been allowed explicitly.

**Logins on.** The console becomes an OAuth 2.1 resource server. The API and `/mcp` require a bearer JWT, checked against a JWKS — supplied as a document, a file or a URL — for signature, issuer, audience, time window and scopes. Public-key algorithms only: RS256, ES256 and EdDSA. Shared-secret `HS*` is refused. It publishes protected-resource metadata at `/.well-known/oauth-protected-resource/mcp`, and it **never issues tokens** — it only verifies them.

## Turning it off {#off}

`/mcp` can be switched off and on while the console is running, and it can start off.

While off it answers **503** with `Retry-After: 60` and a JSON-RPC error (`-32003`) carrying a cure, so a client learns what to do rather than merely that something failed.

Who may throw that switch depends on the posture. With logins off: a caller on the console's own machine, plus any address ranges a setting allows. With logins on: only a token carrying the admin scope — and if no admin scope is configured, nobody.

## What it offers {#offers}

Tools only. No prompts, no resources.

<p class="go"><a href="/console/mcp-tools">Twenty-two tools →</a></p>

---

<p class="pager"><a href="/console/">All of the console</a> · <a href="/console/mcp-tools">Twenty-two tools →</a></p>
