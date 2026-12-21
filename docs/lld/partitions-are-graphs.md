---
title: "A graph is a partition"
description: "graph_id is the partition key, not a filter — so a graph is a real table. And a unique index on each one is what makes it a set of triples rather than a bag."
order: 4
outline: [2, 2]
---

# A graph is a partition

<p class="page-q">What is a named graph, physically?</p>

A table.

```sql
… ) PARTITION BY LIST (graph_id);
```

Not a column you filter on. Each graph gets its own `PARTITION OF pgrdf._pgrdf_quads`, which means dropping a graph is dropping a table, clearing one can truncate rather than delete row by row, and a query scoped to one graph reads one relation instead of filtering a shared heap.

The default partition catches anything without a graph of its own, including graph `0`.

## The unique index is the set {#set}

RDF says a graph is a **set** of triples. Nothing about a heap of rows enforces that, so something has to.

Each graph partition is created with its own unique index:

```sql
CREATE UNIQUE INDEX <part>_spo_uniq
    ON pgrdf.<part> (subject_id, predicate_id, object_id)
    INCLUDE (is_inferred);
```

Three consequences follow, and the third is the one people are surprised by.

**Inserting a triple twice is not an error.** Writes go through the parent with `ON CONFLICT DO NOTHING`, which honours each partition's index, so a repeat is silently dropped. That is set semantics, implemented rather than asserted.

**The index also serves reads.** `INCLUDE (is_inferred)` makes it covering, so a lookup by subject can be answered from the index alone.

**`is_inferred` is not in the key.** It is included, not keyed — so the uniqueness is over `(subject_id, predicate_id, object_id)` alone, and the same triple cannot exist once as asserted and once as inferred in one graph. A statement is in the graph or it is not; how it got there is an attribute of the row, not part of its identity.

## Why it is not on the parent {#parent}

A parent-level unique index would have to include `graph_id`, because a partitioned table's unique index must contain the partition key. And it could not be created at all beside a partition that still holds repeats from an older release.

So since 0.6.41 the index lives on each partition — created with the partition, and on the default partition at install. Same guarantee, reachable without demanding that every existing deployment be clean first. Migrations that require a clean starting state are migrations that do not run.

## The deadlock that shaped partition creation {#lock}

`CREATE TABLE … PARTITION OF …` takes an `AccessExclusiveLock` on the **parent**.

Two sessions that each already hold a lock on the parent — which every graph-creating path does — and then both try to escalate to that parent-level lock produce a textbook deadlock, and PostgreSQL aborts one of them.

This was not theoretical. The test harness runs one backend per worker thread against a shared data directory, so parallel tests that each created a graph raced exactly that window. The original mitigation was to stop running tests in parallel, which removed the race and **tripled the test job's wall time**.

The fix replaces it with a **transaction-scoped advisory lock**: every partition-creating path takes one fixed advisory key first, so concurrent callers *queue* instead of deadlocking.

The key is the ASCII bytes of `pgrd` packed into the low 32 bits — arbitrary, stable, and self-documenting. Transaction-scoped matters: it releases at transaction end, so nothing leaks across test cases the way a session-scoped lock would.

<p class="lede">Any other partition-creating path must take the same key, or the serialisation guarantee is void. A lock discipline is only a discipline if it has no exceptions.</p>

## And a partition gets the parent's privileges {#acl}

A fresh partition would otherwise start with none, so creating a graph would quietly produce one nobody but its creator could read. The parent's ACL is replicated onto each new partition instead — which is why [`42501`](/mechanics/who-acts#table) means a genuine privilege decision rather than an accident of when a graph happened to be made.

---

<p class="pager"><a href="/lld/three-caches">← Three caches deep</a> · <a href="/lld/">How it is built</a> · <a href="/lld/one-boolean-apart">One boolean apart →</a></p>
