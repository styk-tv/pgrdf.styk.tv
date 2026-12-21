---
title: "The engine refuses to answer meaninglessly"
description: "pgrdf.validate runs strict by default: rather than return a verdict that cannot mean anything, it refuses and says why."
order: 3
outline: [2, 2]
---

# The engine refuses to answer meaninglessly

<p class="page-q">Does anything catch this for me?</p>

For one of the two cases, yes — and it is worth knowing exactly which, because a guard you trust further than it reaches is worse than no guard.

`pgrdf.validate` runs with `strict => true` by default. In that mode it **declines to return a verdict that could not carry information**, rather than returning one and relying on you to read the small print. <span class="tag shipped">shipped</span>

```sql
SELECT pgrdf.validate(pgrdf.graph_id('http://example.org/data'), 999);
-- ERROR:  validate: shapes graph 999 declares no SHACL target (0 triples).
--         Nothing would be selected, so a verdict would be vacuous — a missing
--         or wrong graph id reports the same conforms:true as a clean
--         validation. Re-run with strict => false to accept a vacuous pass.
```

Read what that refusal is actually protecting you from. A mistyped shapes graph id is not an exotic failure — it is the most ordinary mistake there is, and without this guard it reports **exactly the same `conforms: true`** as a clean run against real shapes.

## What it catches {#catches}

A shapes graph that **declares no targets at all**. That includes the wrong id, the empty graph, and the shapes file that silently failed to load.

It also catches a shapes graph using a constraint component the chosen mode cannot evaluate — `sh:sparql` under `'native'`, for instance. Returning `conforms: true` because you could not check something is the same lie in a different costume.

## What it cannot catch {#cannot}

The case in [the figure](/mechanics/empty-pass). There, the shapes graph **does** declare a target — `sh:targetClass foaf:Person` is right there — and the shape is perfectly well formed. It simply matched nothing, because nothing in the graph is a `foaf:Person` yet.

That is not a malformed request. It is a true statement about an empty intersection, and there is nothing for the engine to refuse.

Which is the argument for [the ordering](/mechanics/validate-after-reasoning) rather than for a stricter validator. The defence against the second kind is materializing first and then reading coverage.

::: warning `strict => false` EXISTS
You can turn it off, and then an empty shapes graph returns `conforms: true` and unsupported components go unevaluated. That is a legitimate thing to want occasionally. It should never be the default in anything automated.
:::

---

<p class="pager"><a href="/mechanics/validate-after-reasoning">← Validate after you reason</a> · <a href="/mechanics/">All the mechanics</a> · <a href="/mechanics/vacuous-verdict">A verdict for the empty case →</a></p>
