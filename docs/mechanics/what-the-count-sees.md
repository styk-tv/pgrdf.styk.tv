---
title: "What the count actually counts"
description: "The focus node count is the guard, so its exact reach is the question. Measured on pgRDF 0.6.44: which shapes it sees, which it does not, and why it was wrong in the safe direction."
order: 5
outline: [2, 2]
---

# What the count actually counts

<p class="page-q">How far does the guard reach?</p>

[The verdict](/mechanics/vacuous-verdict) rests entirely on one number: how many nodes the shapes could have judged. So the only question that matters about it is **which shapes feed that number** — because a shape the count cannot see is a shape whose coverage nobody is watching.

Here is the measured answer, not the intended one.

## Counted, and not {#table}

| in the shapes graph | counted? |
|---|---|
| a class named by `sh:targetClass` | **yes** |
| a shape that is itself both an `rdfs:Class` and a `sh:NodeShape` | **yes** |
| `sh:targetNode`, `sh:targetSubjectsOf`, `sh:targetObjectsOf` | **no** — and declaring any of them suppresses the verdict entirely |

<p class="behind"><span class="behind-k">measured</span> pgRDF 0.6.44, on a scratch pair of graphs, dropped afterwards. <span class="tag measured">measured</span> <span class="tag gated">console v0.5.0 — release pending</span></p>

The second row is the interesting one, because it used to read **no**.

## The row that was wrong {#bug}

A shape can carry no explicit target at all and still have work to do:

```turtle
ex:Person a rdfs:Class, sh:NodeShape ;
  sh:property [ sh:path ex:age ; sh:datatype xsd:integer ; sh:minCount 1 ] .
```

That is an *implicit class target*: the shape is a class, so SHACL judges that class's instances. And the engine **did** judge them — it failed `ex:bob`, whose age was the string `"x"`, and it passed `ex:alice`, aged 31.

The console counted **zero** focus nodes anyway, called alice's perfectly real pass **VACUOUS**, and refused to advance it. A legitimate checkpoint was blocked by a graph that had actually been checked.

The count now includes a shape that is itself an `rdfs:Class` **and** a `sh:NodeShape`. Re-run, and the same pair reports `conforms`, **1 focus node**, next step `checkpoint`.

## Which direction a guard fails in {#direction}

That bug mattered, and it is worth being precise about *how* it mattered.

It produced a **false VACUOUS** — never a false pass. A graph that had been judged was refused advancement; no graph that had gone unjudged was ever frozen. The cost was a stuck pipeline and an operator asking why.

Compare the bug it was not. Had the count been too *generous* — had it reported nodes the engine never looked at — then a run where nothing was checked would have advanced, been checkpointed, and been cited later as proof. Nobody would have asked anything, because nothing would have looked wrong.

<p class="lede">A guard that fails towards refusing costs you time. A guard that fails towards passing costs you the guarantee, and does it silently. Only the first kind belongs in something automated.</p>

This is also why the count stays conservative about what it recognises.

## What the engine does not implicitly target {#not}

Two near-misses, both refused by [strict mode](/mechanics/strict-mode) as *declares no SHACL target*:

- an `owl:Class` that is a `sh:NodeShape`
- an `rdfs:Class` carrying `sh:property`, but without `a sh:NodeShape`

The console counts only what the engine was observed to target. Recognising more than the engine does would mean reporting focus nodes for a run in which nothing was selected — turning a vacuous run into a pass, which is exactly the failure direction the previous section rules out.

## The count catches what the engine's pre-check lets through {#precheck}

Strict mode refuses a shapes graph that declares no target. That check is **coarser than it looks**, and the gap is exactly what the count exists to cover.

Put an unrelated `rdfs:Class` beside an unrelated `sh:NodeShape` — neither of them the other — and nothing selects anything:

```turtle
ex:Person   a rdfs:Class .
ex:AgeShape a sh:NodeShape ;
  sh:property [ sh:path ex:age ; sh:datatype xsd:integer ] .
```

Against a graph where `ex:bob` is an `ex:Person` with `ex:age "x"`, here is what each layer said:

| layer | answer |
|---|---|
| strict mode | **no refusal** — the *declares no target* check did not fire |
| the engine | `conforms: true`, no results, 3.6 ms, act recorded |
| the console | **VACUOUS** — 0 focus nodes · 0 target classes · 0 other target kinds |

And `"x"` is not an integer. The same data, judged by [a shape that is itself the class](#bug), **fails bob**. Here nobody looked at him at all.

<p class="lede">The engine's answer was true. The run was empty. Only the count could tell the difference, and the count is what refused to advance it.</p>

<p class="behind"><span class="behind-k">measured</span> pgRDF 0.6.44, console 0.5.0, on 2026-12-21, on scratch graphs since dropped. <span class="tag measured">measured</span> <span class="tag gated">console v0.5.0 — release pending</span></p>

This is the clearest statement of what the verdict is for. Strict mode is a text-level check over the shapes graph; the count is a query over the data. Two different questions, and the second one catches what the first was never asked.

---

<p class="pager"><a href="/mechanics/vacuous-verdict">← A verdict for the empty case</a> · <a href="/mechanics/">All the mechanics</a> · <a href="/mechanics/shape-targets">The four ways a shape finds work →</a></p>
