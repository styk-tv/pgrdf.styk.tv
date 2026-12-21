---
title: "Every row was true"
description: "An answer can be short in three different ways. Two of them the engine reports and one it never will, because that one is the one you asked for."
order: 24
outline: [2, 2]
---

# Every row was true

<p class="page-q">The rows check out. Is the answer right?</p>

Those are different questions, and the gap between them is where a great deal
of confident wrong reporting lives.

A row is evidence. A **set of rows is a claim** — about what exists, how many
there are, how varied they are. Checking the rows verifies the evidence and
says nothing whatever about the claim, because the way a set of rows goes
wrong is by being short, and shortness leaves no trace in any row.

<WatchItStop />

## What the figure did {#what}

Nine engineers across four projects. Ask for engineers and their projects,
take the first three, and you get three true rows that between them mention
**one** project.

A report built on those rows says *every engineer works on apollo*, and it can
cite three true rows in support. Nothing in it is false except the thing it is
for.

Sort the other way and you get three different true rows implying **two**
projects. The ordering decided which truth you were shown — and ordering is
usually an afterthought that nobody writes down, which means the same code can
produce a different wrong answer tomorrow for a reason no one will think to
look for.

## Three ways to be short {#three}

This is the part worth keeping, and all of it is measured.

| How the answer got short | `capped` | `path_depth_truncations` | does `complete=true` refuse? |
|---|---|---|---|
| the tool's `limit_rows` was reached | **true** | 0 | no |
| a `LIMIT` you wrote in the query | false | 0 | no |
| a property path hit its depth cap | false | **> 0** | **yes — `54000`** |

<p class="behind"><span class="behind-k">measured</span> Same query, same graph, run three ways on 2026-12-21. With <code>limit_rows: 3</code> the answer came back <code>capped: true</code> and the summary said <i>3 rows · CAPPED at limit_rows</i>. With <code>LIMIT 3</code> written into the SPARQL instead, the identical three rows came back <code>capped: false</code> and <i>the whole answer for THIS call</i>. Adding <code>complete: true</code> to the capped call did <b>not</b> turn it into a refusal. <span class="tag measured">measured</span></p>

## The boundary that is easy to get wrong {#boundary}

Read that table once more, because the obvious inference from it is false.

`capped: false` does **not** mean *this is all the data*. It means *the tool
did not cut this*. Those are different facts, and the second one is the only
one an instrument can honestly report.

And `complete=true` is not a completeness gate in general. It refuses on
exactly one condition — a property path that stopped before exhausting itself
— and it is right to be that narrow. That is the only one of the three that
**nobody asked for**. A `limit_rows` is the caller's own setting. A `LIMIT` is
the caller's own query. A path depth cap is the engine running out of room
part way through answering, which is the one case where the caller's intent
and the engine's behaviour have come apart without anyone deciding so.

<p class="lede">An instrument that reports your own decisions back to you as faults is an instrument you will switch off.</p>

So the division is deliberate: the engine reports the cut it made, stays quiet
about the cut you made, and refuses on the cut neither of you chose.

<p class="go"><a href="/mechanics/the-walk-that-stopped">Watch the third one bite — and turn a short answer into a false one →</a></p>

## What to actually do {#do}

**Count before you list.** `COUNT(*)` is one cheap query and it is the only
thing that tells you whether the list you are about to read is the whole list.
Every aggregate in the figure above would have been caught by it.

**Never aggregate over a truncated set.** A `COUNT(DISTINCT …)` over the first
*n* rows is not an estimate of the real one. It is a number about an arbitrary
subset, and it will usually be too small by an amount nobody can bound.

**Record the ordering.** If a result is cut, the `ORDER BY` is no longer a
presentation detail — it is the selection criterion, and an unordered cut is
not reproducible.

**Read the per-call stats, not just the rows.** pgRDF returns completeness
figures with every call. The instrument is there; its limits are the ones in
the table above, and knowing them is what makes it worth reading.

## The pattern again {#pattern}

Fourth page on this site, same shape:

- [a typo compiles](/mechanics/a-typo-compiles) — a misspelled predicate returns no rows, no error;
- [two files, one graph](/mechanics/two-files-one-graph) — a checksum answers correctly about the wrong object;
- [it prints the same](/mechanics/it-prints-the-same) — a value is visibly present and unmatchable;
- and this one — every row true, the set a lie.

None of them produces an error. None is caught by a test asserting that
nothing threw. Each is a correct machine doing exactly what it was asked, and
the thing you will later be wrong about is not in the output at all.

---

<p class="pager"><a href="/mechanics/it-prints-the-same">← It prints the same</a> · <a href="/mechanics/">All the mechanics</a> · <a href="/mechanics/refusal-or-fault">A refusal is not a fault →</a></p>
