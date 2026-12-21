---
title: "A view you can cite"
description: "Saved places, per-graph predicate flags and a copyable address exist for one reason: so that what you are looking at can be named, handed to someone else, and arrive as the same thing."
order: 11
outline: [2, 2]
---

# A view you can cite

<p class="page-q">I can see it. Can I show it to someone?</p>

This sounds like a convenience feature. It is not. It is the difference
between an interface you explore and an interface you can **argue from**.

If what you are looking at cannot be named and handed over, then every finding
you make in it degrades into a screenshot and a sentence beginning *"if you
click around for a bit you'll see…"*. The console is built so that does not
happen, through three separate mechanisms that all serve the same end.

## Places {#places}

A **place** saves four things together: the trail you are on, what is
selected, the view itself, and whether the lens was on.

All four, because any one of them alone reproduces the wrong thing. Trail and
selection without the view puts your reader somewhere correct and unreadable.
The view without the lens shows them the drawing without the thing you were
pointing at.

Places can be written to a JSON file and read back, which makes them an
artifact rather than a browser setting — something that can sit in a ticket,
or beside a report, or in a repository. **Copy the address** does the shorter
version: a link that opens on the same place.

The panel also keeps the last 20 levels visited in this tab, which is the
undo-shaped half of the same idea.

## Flags that belong to the graph, not the window {#flags}

Every predicate at a level is set to **show**, **fold** to a count, or
**hide**. A preset — data, schema, or all — sets the defaults and your own
choices override it.

Two decisions about where those settings live are worth reading closely,
because both are the unglamorous kind that only announce themselves when they
are absent.

**They are kept per graph.** Not globally. A vocabulary and a dataset want
completely different things folded, and one shared setting would mean every
move between them starts with repairing the view.

**They never depend on the window size.** This is the important one. A
responsive interface that quietly drops columns, collapses rows, or stops
drawing edges below some width is an interface where *what you see* is a
function of *how wide your browser is*. Two people looking at the same saved
place on different screens see different graphs, and neither of them has been
told.

So the flags are state you set, not state the layout infers. The view reflows;
**what is in it does not**.

## And the one that makes the other two true {#same-call}

A place is only worth handing over if the thing it reopens is the same thing.
That holds here because the interface and
[an agent on the MCP surface](/console/mcp) go down **one call path** — the
same request produces the same outcome, including the same refusals, and both
appear in the console's one list of calls.

So a place is not a snapshot of a rendering. It is a set of coordinates into
something that will answer identically next time, for you, for a colleague, or
for a machine asking the same question through a different door.

## What this is actually for {#for}

The site's argument is that [failure is the informative
half](/mechanics/typed-refusal). That argument only pays off if a failure can
be **pointed at**: this graph, this class, these shapes, this verdict, this
node, with these predicates folded and this lens on.

A findings list that reads *"validation looks wrong on the big graph"* costs
someone an afternoon. A findings list of saved places costs them the time it
takes to click one. The mechanisms on this page are what move an observation
from the first category to the second, and that is why they are not a
convenience feature.

---

<p class="pager"><a href="/console/where-numbers-come-from">← Where each number comes from</a> · <a href="/console/">All of the console</a> · <a href="/console/getting-around">Getting around →</a></p>
