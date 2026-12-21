---
title: "Nothing rests on nothing"
description: "A verdict that judged nothing cannot become the foundation of a frozen graph. The next step refuses, whatever the boolean said."
order: 5
outline: [2, 2]
---

# Nothing rests on nothing

<p class="page-q">What stops a vacuous pass being treated as a real one?</p>

Not a warning. Warnings are advice, and advice does not survive contact with a pipeline that only reads a boolean.

What stops it is that **the next step refuses**.

## The guarantee {#guarantee}

Through the console's tools, a run it calls [VACUOUS](/mechanics/vacuous-verdict) is never advanced to *validated*. And `checkpoint` refuses unless the graph is validated and its materialization is still current. So **no checkpoint rests on a vacuous run**, and `admit` — which chains the whole lifecycle — stops at one rather than carrying on: *the shapes never saw this data; nothing to admit.* <span class="tag gated">console v0.5.0 — release pending</span>

The important part is what this does *not* depend on. The report still says `conforms: true`. A pipeline that read only the boolean, drew the wrong conclusion and carried on would **still be refused at the next step**. The protection does not require anyone to read carefully, which is the only kind of protection worth having.

## Four things it does not say {#limits}

1. **It is exactly as wide as VACUOUS is.** A run empty for `sh:targetNode`, `sh:targetSubjectsOf` or `sh:targetObjectsOf` targets reads as conforming, *is* advanced to validated, and **can** be checkpointed. The guarantee covers the verdict, not vacuity in general.
2. **Validated is the console's record** — a ledger it keeps in the same database, not a fact the engine holds. A pipeline calling the engine's lock directly from SQL never meets this guard at all.
3. **A vacuous run does not clear an earlier pass.** Conform against shapes A, then get VACUOUS against shapes B: the graph is still validated on A's run and a checkpoint may follow. So *"checkpoint cannot follow a vacuous run"* is false; *"no checkpoint rests on one"* is true.
4. **Which is only safe because of what a checkpoint records.** It names the validation it rests on — shapes graph, verdict, focus count, time — beside the engine's own manifest. What gets frozen in that example names A's run, and says so.

## The idea worth taking away {#idea}

Freezing a graph does not assert that the graph is good.

It asserts **which judgment it was good against**, and keeps the receipt. A graph that cannot name the verdict it was frozen under has not been signed off; it has merely been stopped.

---

<p class="pager"><a href="/mechanics/vacuous-verdict">← A verdict for the empty case</a> · <a href="/mechanics/">All the mechanics</a></p>
