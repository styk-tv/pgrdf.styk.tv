---
title: "Mechanics"
description: "How pgRDF actually behaves, as things you can operate rather than diagrams you have to believe."
order: 0
outline: [2, 2]
---

# Mechanics

<p class="lede">Each of these is one idea, on one page, with one thing you can operate. Nothing here is a picture of a process — every figure runs the process and shows you what changed. They are flat, two-dimensional and deliberately small, because the point is the mechanism, not the scenery.</p>

## Start here {#start}

<ul class="cards">
<li class="card"><a href="/mechanics/empty-pass"><span class="card-k">Why did it pass?</span><span class="card-t">The pass that means nothing</span><span class="card-n">two switches</span></a></li>
<li class="card"><a href="/mechanics/what-reasoning-added"><span class="card-k">What did the reasoner do?</span><span class="card-t">Facts you did not write</span><span class="card-n">three profiles</span></a></li>
<li class="card"><a href="/mechanics/typed-refusal"><span class="card-k">What do I do about it?</span><span class="card-t">Failure as a routing decision</span><span class="card-n">six results, four lanes</span></a></li>
</ul>

## Why these three {#why}

They are the three questions that come up in order, every time, and the three places where the usual mental model is wrong.

The first is about **trust**: a green tick is the least informative answer a validator can give, and it is the one most pipelines are wired to watch. The second is about **reach**: reasoning is usually sold as inference and experienced as opacity, so the useful question is not how many facts appeared but which ones, and from what. The third is about **recovery**: a failure that carries its own type is not a complaint, it is an instruction, and instructions can be routed by code.

Taken together they describe a loop in which failure is the signal that moves work forward, rather than the thing you avoid in order to ship.

## What is still coming {#coming}

<ul class="cards">
<li class="card"><span class="card-k">Import, materialize, validate, checkpoint</span><span class="card-t">The loop you actually run <span class="tag roadmap">roadmap</span></span><span class="card-n">being built</span></li>
<li class="card"><span class="card-k">Where a SPARQL query becomes SQL</span><span class="card-t">The translation <span class="tag roadmap">roadmap</span></span><span class="card-n">being built</span></li>
<li class="card"><span class="card-k">Real computation in your browser</span><span class="card-t">Run it here <span class="tag roadmap">roadmap</span></span><span class="card-n">being built</span></li>
</ul>
