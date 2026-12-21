---
title: "Four phases, four backends"
description: "A bulk load has to commit between phases, build indexes in parallel, and own several streams at once. One PostgreSQL function can do none of those, so the loader is a worker pool."
order: 6
outline: [2, 2]
---

# Four phases, four backends

<p class="page-q">Why is the bulk loader not just a function?</p>

Because of what a function cannot do.

A single `#[pg_extern]` function runs inside the **caller's** transaction. It cannot commit halfway. It cannot run three `CREATE INDEX` statements at once. It cannot own several `COPY` streams simultaneously. A bulk load at scale needs all three.

So the staged loader is a **dynamic background-worker pool**: a thin coordinator, callable from SQL, which spawns workers at run time. Each worker is its own backend, with its own transactions, owning one phase or one shard.

<p class="lede">Commit-per-phase lives in the workers, not the coordinator. The engine's notes call that the load-bearing design decision, and everything else on this page follows from it.</p>

## The four phases {#phases}

| phase | what it does |
|---|---|
| **STAGE** | parse, and insert into `UNLOGGED` staging tables |
| **DICT** | build the dictionary, set-based and in parallel |
| **RESOLVE** | hash-join every staged triple to its quad, then `ATTACH` the result as the graph's partition |
| **INDEX** | build the indexes, several at once across workers |

Each phase body runs inside one `BackgroundWorker::transaction(…)` — its own committed top-level transaction, in its own backend. That transaction boundary *is* the recovery point: a phase either committed or it did not.

RESOLVE is worth pausing on. It builds the graph's quads as a plain `CREATE TABLE … AS SELECT` — a parallel hash join into a table that is not yet a partition — and only then attaches it to the parent. The expensive work happens with no partition-level locking in the way, and the attach is the cheap part.

## The discovery worth stealing {#identity}

This one is transferable to any PostgreSQL system, and it is not obvious from the outside.

`_pgrdf_dictionary.id` is `GENERATED ALWAYS AS IDENTITY`. Therefore **any** `INSERT INTO _pgrdf_dictionary SELECT …` is planned as parallel-**unsafe**.

Read what that means. Not just the insert — *the whole statement*, including the expensive `DISTINCT` over the staging scan, collapses to a single-threaded plan on the leader. And every row still pays a `nextval`.

One column attribute, declared for a perfectly good reason, silently serializes the most expensive statement in the load.

The fix is to stop asking the identity column for ids:

```sql
-- in parallel: PG14+ plans Gather → Parallel Append → Parallel Seq Scan,
-- because the target has no IDENTITY
CREATE UNLOGGED TABLE dict_uri AS
  SELECT …, row_number() OVER () AS id FROM …;

-- then one cheap serial pass, supplying the ids explicitly
INSERT INTO _pgrdf_dictionary (…) OVERRIDING SYSTEM VALUE SELECT … FROM dict_uri;
```

The dedup runs parallel because its target is an ordinary table. `row_number()` pre-assigns each distinct term a contiguous id. A single insert then copies the already-numbered rows in, with no `nextval` anywhere.

Alongside it, the `parallel_workers` table reloption on the staging, dictionary and resolved-quad tables, plus the per-session parallel settings — which the notes describe, bluntly, as *the* fix for "lights up N cores, not all of them".

## Reproducing an ordering that set-based SQL does not have {#ordering}

A literal's datatype is [a dictionary id, not a string](/lld/the-dictionary#datatype), so the datatype IRI must be interned **before** any literal that refers to it.

The single-backend loader gets this for free: it interns all URIs first, then literals. Set-based SQL has no "first, then", so the staged DICT phase has to rebuild the same ordering *by construction* — the datatype IRIs are folded into the URI dictionary, and resolving a literal's datatype becomes a join against ids `row_number()` has already handed out.

Same rule, same rows, reached a different way. That is the recurring shape of this phase: every guarantee the row-at-a-time loader got from sequence has to be re-established as structure.

## Two mistakes the pool is built to avoid {#mistakes}

**A pointer is meaningless in another backend.** `bgw_main_arg` is one `Datum` and `bgw_extra` has only 127 usable bytes — nowhere near enough for a path and a settings blob. So a worker receives only its integer **slot index**, and reads its real payload from shared memory, stored as fixed inline byte arrays. No Rust `String`, no pointers: a pointer valid in the coordinator is garbage in the worker's address space.

**The parent must not hold a lock the children need.** A dynamic worker does not inherit the spawner's database, so the coordinator records its own database OID into the shared-memory job slot and the worker connects by OID — fixed-width, already in the slot, no truncation risk that a name would carry.

And the proof table that confirms every worker committed ships in the install SQL rather than being created or truncated by the coordinator. Had the coordinator held `TRUNCATE`'s `ACCESS EXCLUSIVE` lock while waiting for its workers to finish, the workers' inserts would have blocked on that lock forever: the parent waiting on the children, the children waiting on the parent's lock. Instead each worker inserts a row tagged with the job id, and the coordinator counts only its own job's rows.

That count is an *independent* proof — read from the table, under the caller's own snapshot — rather than a flag the workers set about themselves. A worker reporting its own success is a claim; a committed row is evidence.

## And it needs to be in `shared_preload_libraries` {#preload}

Background workers are registered from the postmaster startup path, so the staged loader requires `shared_preload_libraries = 'pgrdf'`. Without it, the loader refuses by name rather than failing obscurely — [one of the six refusals that still arrive as `XX000`](/mechanics/refusal-or-fault#xx000).

---

<p class="pager"><a href="/lld/one-boolean-apart">← One boolean apart</a> · <a href="/lld/">How it is built</a> · <a href="/mechanics/">The mechanics →</a></p>
