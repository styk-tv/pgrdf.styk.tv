---
title: "Tools whose write is a parameter"
description: "Three tools on the pgRDF MCP surface read by default and write only when asked, and one answers a typed refusal rather than pretend it can reload itself."
order: 16
outline: [2, 2]
---

# Tools whose write is a parameter

<p class="page-q">What about the four that are neither?</p>

[Eight read](/console/mcp-reads) and [ten write](/console/mcp-writes) leaves
four of the twenty-two unaccounted for. Three of them are read tools that will
write **if you ask in the call**, and one is a tool that does nothing at all,
on purpose.

## Read unless told otherwise {#three}

| Tool | Reads | Writes only with |
|---|---|---|
| `pgrdf_backup` | export, manifest and verify, against copies kept outside the database | `action=restore` |
| `pgrdf_modules` | the index of ontology modules **this console** is configured to load | `load=true` |
| `pgrdf_sync` | scans folders for `.ttl`, hashes each file, and reports it new, changed or unchanged against what was imported | `import=true` |

The default on all three is the harmless one. That matters more than it sounds:
a tool whose dangerous mode is the default is a tool that gets called
dangerously by accident, and agent frameworks are extremely good at calling
things by accident.

On a read-only door all three still run — in their read form. The door does not
hide them, it constrains what they are allowed to become.

`pgrdf_modules` is worth being exact about, because the name invites a wrong
reading. It is not a list of capabilities the engine offers. It is an index of
the ontology modules **the console has been set up to load**, which is a
property of this deployment and not of pgRDF. Two consoles against the same
database can answer it differently, and both answers are correct.

`pgrdf_sync` reports locked graphs and then leaves them alone. A lock is the
engine's, and a file watcher is not a reason to break one.

### `pgrdf_backup` will not overwrite {#backup}

`action=restore` restores **beside** the original rather than over it. There is
no argument that makes it overwrite, which is a deliberate absence rather than a
gap somebody will fill in later.

A restore that can clobber the thing you are restoring from is a restore that
can turn a recoverable situation into an unrecoverable one, usually at exactly
the moment somebody is already having a bad day. So the operation is not
offered, and reconciling the two copies afterwards is left as a decision a
person makes with both of them in front of them.

## The one that refuses to be either {#reload}

`pgrdf_reload` changes nothing, and it is not a read.

A compiled server cannot swap its code in place. So rather than return
something agreeable, the call answers with a **typed refusal** that reports the
version now running and whether the binary on disk is newer. To run a new
build, restart.

This is a small thing that illustrates the whole posture of the surface. There
are three ways to handle a capability you do not have:

| | what the caller learns |
|---|---|
| Pretend it worked | nothing, until much later, incorrectly |
| Omit the tool | that this server has no opinion about reloading |
| **Refuse, with the versions** | that reload is not possible here, what is running, and whether it is stale |

Only the third leaves the caller better off than before it asked. The refusal
is more useful than a success would have been, because what the caller actually
wanted to know was *am I running the current build* — and that question gets
answered either way.

[Why a refusal is not a failure →](/mechanics/refusal-or-fault)

---

<p class="pager"><a href="/console/mcp-writes">← What changes state</a> · <a href="/console/mcp-refusals">Two kinds of no →</a></p>
