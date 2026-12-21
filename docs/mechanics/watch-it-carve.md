---
title: "A slice has a rim"
description: "Carving a neighbourhood out of a graph gives you a ball of triples and an edge where it stopped. pgRDF counts that edge and tells you it is there, because nothing inside the slice can."
order: 12
outline: [2, 2]
---

# A slice has a rim

<p class="page-q">What did the slice leave behind?</p>

An agent rarely wants a whole graph. It wants the part around something — this
order, this customer, this run — small enough to validate in milliseconds and
hand to a model whole. `carve_graph` is how pgRDF cuts that part out.

The cut is the easy half. The hard half is knowing what the cut *missed*, and
that is the half most tools are silent about.

<WatchItCarve />

## Two ways to ask for a part {#two-forms}

`carve_graph` takes either a predicate or a set of seeds. They answer different
questions and are not interchangeable.

| Form | Call | What you get |
|---|---|---|
| **By predicate** | `carve_graph(src, 'foaf:knows', dst)` | every triple using that one predicate, across everybody |
| **By neighbourhood** | `carve_graph(src, ARRAY['ex:alice'], dst, 2)` | everything around the seeds, up to `max_hops` steps |

The predicate form slices *across* the graph: one relation, every subject. On
the fourteen-triple graph above, carving `foaf:knows` returns **2** — Alice
knows Bob and Bob knows Carol, and nothing else. The neighbourhood form slices
*around* a point, and that is the one with a rim.

Both return what the destination **gained**, not how much was read. Run the same
carve twice and the second returns `0`: the destination already holds those
triples, and a graph is a set.

## A hop is not a direction {#direction}

The figure grows the ball from Alice, and it is tempting to read that as
following arrows out of her. It is not.

pgRDF walks the edge relation in both directions — its recursive step unions
`subject → object` with `object → subject`. So a neighbourhood is genuinely a
*neighbourhood*, not a reachable set.

Seed `ex:apollo` with `max_hops = 1` on the same graph and you get **7**
triples, four of which are Alice's. Alice is one hop from the project not
because she is reachable from it, but because she points at it. Measured on a
live bench, not reasoned about: carving the project's neighbourhood hands you
the engineer who works on it.

That is almost always what you wanted. It is worth knowing it is what you asked
for.

## What lands in the slice {#what-lands}

Once the ball is fixed, the slice is every triple with **at least one end
inside it** — which is why one hop around Alice returns nine triples and not
her own four.

Reading it as two passes makes the shape clear:

- every triple whose **subject** is in the ball — so Bob and Apollo contribute
  everything they say, including `bob foaf:knows ex:carol`, whose object is
  outside;
- plus every triple whose **object** is in the ball and whose subject is not —
  which is how `ex:zenith a ex:Project` arrives at two hops, carried in by a
  class that was already there.

The slice therefore always reaches one edge past the ball. Those extra ends are
the rim: nodes the slice names and then says nothing about.

## The rim cannot explain itself {#rim}

Step three of the figure asks the slice which nodes it names and leaves silent.
Three come back. They are not the same kind of thing:

- `ex:Engineer` and `ex:Project` are classes. The source graph never describes
  them either — nothing was lost.
- `ex:carol` is a person the source **does** describe. Three triples about her
  were left behind because the hop limit stopped there.

The query cannot tell these apart, because the difference is not in the slice.
It is in the graph the slice came from.

Step five is worse, and is the reason this page exists. At two hops the rim
comes back as the three classes and nothing else — **identical to the rim of
the complete graph**. By that signal the slice looks closed. It holds thirteen
of fourteen triples: Zenith arrived with its type and without its title. No
query over the slice will tell you, because inside the slice nothing is
missing.

::: tip THE GENERAL CASE
You cannot audit a cut from inside the cut. Whatever did the cutting has to say
so, at the time, or the information is gone.
:::

## So the engine says so {#notice}

It does. A neighbourhood carve that stopped at the hop limit raises a notice.
This is pgRDF's own example of it, from a one-hop carve on a larger graph than
the one above:

```
NOTICE:  carve_graph: neighbourhood continues beyond max_hops=1 — 4 adjacent
         node(s) were not expanded; the slice is the requested 1-hop ball, not
         a closed component (raise max_hops to widen)
```

Three things about it are worth reading closely.

**It counts nodes, not triples.** The number is how many nodes adjacent to the
outermost ring were not pulled into the ball. That is a statement about the
*ball*, not about whether your slice happens to hold every triple — so a carve
can hand you a complete graph and still warn, correctly, that the ball stopped
early.

**It fires only when there is something to say.** The engine computes the
count and raises the notice when it is above zero. Silence is the signal that
the ball closed on its own.

**It is also written down.** The count lands in the act record as `boundary`,
beside `hops` and the rows gained, so a run that nobody was watching can still
be asked afterwards what it left on the rim.

## Why this is the pattern, not a detail {#pattern}

The same shape turns up everywhere in pgRDF, and it is the thing worth taking
from this page:

- a validation run that judged nothing [reports that it judged
  nothing](/mechanics/vacuous-verdict) rather than returning a bare `true`;
- a query whose path search hit its depth limit says so, rather than returning
  a short answer as if it were the answer;
- a carve that stopped at the hop limit names the rim it stopped at.

In each case the honest result is not a different answer — it is the same
answer with its own limits attached. An agent that can read those limits can
decide to widen the hops, raise the depth, or go and look. An agent that cannot
read them will act on a slice that looks complete.

<p class="trail"><a href="/mechanics/watch-it-reason">Watch it reason</a> → <a href="/mechanics/vacuous-verdict">A verdict for the empty case</a> → <a href="/mechanics/refusal-or-fault">A refusal is not a fault</a></p>
