---
title: "Three caches deep"
description: "Interning a term asks three places before it asks the table. One field in the cache key is the only thing standing between that design and silent corruption."
order: 3
outline: [2, 2]
---

# Three caches deep

<p class="page-q">How does interning stay fast?</p>

Every triple loaded asks the same question three times: *have I seen this term?* At a billion triples that question is the load.

So it is asked in three places, cheapest first.

| asked | answers | scope |
|---|---|---|
| a per-call hash map in the loader | "I saw this term **inside this file**" | one call, no locks at all |
| a fixed-size table in PostgreSQL shared memory | "I saw this term **in any backend since the postmaster started**" | the whole instance |
| `_pgrdf_dictionary` | the truth | the database |

Only the third is a table read. The first two exist so that the overwhelming majority of lookups never become one.

## The shared-memory table {#shmem}

An open-addressed hash table in postmaster shared memory, **16,384 slots × 32 bytes = 512 KiB**, keyed by a fingerprint of the term and mapping to its dictionary id. Linear probing up to a fixed depth; a full probe streak evicts the canonical slot rather than growing.

The hit path is a shared lock and two slot probes, which the design notes put well under a microsecond. Its value is not raw speed, though — it is that a *second connection's first* lookup of an already-warmed term never touches the dictionary at all. A cache inside one backend cannot do that.

The fingerprint is 64-bit, stored as a `u128` pair, which puts a false hit somewhere around 2⁻¹²⁸ at fleet scale.

## The field that prevents corruption {#scoping}

Here is the part worth reading twice.

Shared memory belongs to the **postmaster**, so it is shared across every database on the instance. `_pgrdf_dictionary` is an ordinary table, so it belongs to **one database**. The same term — the same bytes, the same type — is therefore a *different id* in database A and database B.

So the database OID is part of the cache key. Without it:

<p class="lede">A fingerprint warmed by database A would be a hit in database B, resolve to an id that means a different term there, and the caller would write quads pointing at terms it never saw.</p>

Not a crash. Not an error. Quads that are structurally perfect and semantically wrong, in a graph that validates, queries and digests without complaint — and whose every statement is about the wrong thing.

The design notes are explicit that the generation counter does not cover this case, because every database on the instance shares one counter and one keyspace. Only the OID in the key does. The staged loader's worker pool carries the database OID explicitly for the same reason, and reaches its database by OID rather than by name — an OID is a fixed-width `u32` that already fits the shared-memory slot, where a name could be truncated by an inline byte array.

This is the single best argument on this whole site for why [an id is an address, not a name](/lld/two-tables#ids).

## Rollback, and what you are allowed to publish {#rollback}

A dictionary `INSERT` can be rolled back. A shared-memory write cannot.

Publish a new `(term → id)` pair to shared memory the moment you insert it, and an aborted transaction leaves every other backend on the instance holding a mapping to a row that does not exist.

So the two sources are treated differently, which is the right asymmetry:

- a pair found by `SELECT` is **already committed**, and goes straight to shared memory
- a pair created by `INSERT` is **staged** in a per-backend pending list and published only on `XACT_EVENT_COMMIT`

Transaction semantics, honoured by a cache that is not itself transactional. The cost is a pending list; the alternative is a cache that lies after any rollback.

## What to take from this {#takeaway}

Three things, and none of them is the cache.

**A fast path must be as correct as the slow path.** Both the database OID and the commit staging exist because a cache that is right 99.99% of the time is not a cache, it is a corruption schedule.

**The dangerous bugs here are silent.** A truncated name errors. A wrong-but-valid id does not. Which is why both mitigations target the quiet failure rather than the loud one.

**The layering follows the question.** Within a file, within an instance, within a database — three different scopes of the same question, three different structures, and a different correctness problem at each boundary.

---

<p class="pager"><a href="/lld/the-dictionary">← The dictionary</a> · <a href="/lld/">How it is built</a> · <a href="/lld/partitions-are-graphs">A graph is a partition →</a></p>
