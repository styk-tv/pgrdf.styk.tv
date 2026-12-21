---
title: "Mechanics"
description: "How pgRDF behaves, one idea per page, each with something you can operate. Flat, two-dimensional, and checkable."
order: 0
outline: [2, 2]
---

# Mechanics

<p class="lede">One idea per page, each with one thing you can work. Nothing here is a picture of a process — the figures run the process and show you what changed, and one page lets you query a real graph in your own browser. They are flat and deliberately small, because the point is the mechanism rather than the scenery.</p>

## Ways to read it {#paths}

**In ten minutes** — the argument, end to end.

<p class="trail"><a href="/mechanics/empty-pass">The pass that means nothing</a> → <a href="/mechanics/what-reasoning-added">Facts you did not write</a> → <a href="/mechanics/typed-refusal">Failure as a routing decision</a></p>

**If you have used OWL before and been burned** — the two misreadings that do it.

<p class="trail"><a href="/mechanics/domain-and-range">Domain and range do not check</a> → <a href="/mechanics/absence-is-not-denial">Absence is not denial</a></p>

**If you are automating against it** — what a machine needs from a failure.

<p class="trail"><a href="/mechanics/typed-refusal">Failure as a routing decision</a> → <a href="/console/mcp-tools#refusals">Which side refused</a> → <a href="/mechanics/nothing-rests-on-nothing">Nothing rests on nothing</a></p>

**Show me, do not tell me.**

<p class="trail"><a href="/mechanics/run-a-query-here">Run a query here</a></p>

## Judging a graph {#judging}

<ul class="cards">
<li class="card"><a href="/mechanics/watch-it-reason"><span class="card-k">What does reasoning do?</span><span class="card-t">Watch it reason</span><span class="card-n">ten triples, checked live</span></a></li>
<li class="card"><a href="/mechanics/watch-it-judge"><span class="card-k">What does validation hand back?</span><span class="card-t">A report is a list of reasons</span><span class="card-n">three people, two wrong</span></a></li>
<li class="card"><a href="/mechanics/empty-pass"><span class="card-k">Why did it pass?</span><span class="card-t">The pass that means nothing</span><span class="card-n">two switches</span></a></li>
<li class="card"><a href="/mechanics/validate-after-reasoning"><span class="card-k">Why is the order not taste?</span><span class="card-t">Validate after you reason</span><span class="card-n">the division of labour</span></a></li>
<li class="card"><a href="/mechanics/strict-mode"><span class="card-k">Does anything catch this?</span><span class="card-t">The engine refuses to answer meaninglessly</span><span class="card-n">what it does and does not catch</span></a></li>
<li class="card"><a href="/mechanics/vacuous-verdict"><span class="card-k">Can a layer above do better?</span><span class="card-t">A verdict for the empty case</span><span class="card-n">and where its count stops</span></a></li>
<li class="card"><a href="/mechanics/every-row-was-true"><span class="card-k">The rows check out — is the answer right?</span><span class="card-t">Every row was true</span><span class="card-n">three ways to be short, two of them reported</span></a></li>
<li class="card"><a href="/mechanics/the-walk-that-stopped"><span class="card-k">Can a true answer be the wrong answer?</span><span class="card-t">The walk that stopped</span><span class="card-n">a bounded path, and the false it returns over a graph that connects</span></a></li>
<li class="card"><a href="/mechanics/one-word-two-thousand-rows"><span class="card-k">So what actually fixes it?</span><span class="card-t">One word, two thousand rows</span><span class="card-n">a declaration, a profile that knows it, and a walk that becomes a row</span></a></li>
<li class="card"><a href="/mechanics/which-graph-answered"><span class="card-k">Two values, a shape that allows one — a violation?</span><span class="card-t">Which graph answered?</span><span class="card-n">an unscoped query, and the breach that no graph holds</span></a></li>
<li class="card"><a href="/mechanics/the-list-came-back-shuffled"><span class="card-k">Every value came back — is the answer right?</span><span class="card-t">The list came back shuffled</span><span class="card-n">an ordered structure, read by a query that has no order</span></a></li>
<li class="card"><a href="/mechanics/a-warning-is-not-a-warning"><span class="card-k">I marked it a warning — why did it stop?</span><span class="card-t">A warning is not a warning</span><span class="card-n">severity is in the report, and not in the verdict</span></a></li>
<li class="card"><a href="/mechanics/two-people-one-email"><span class="card-k">Why did reasoning break my valid graph?</span><span class="card-t">Two people, one email</span><span class="card-n">one ontology line merges two identities and four rules fail</span></a></li>
<li class="card"><a href="/mechanics/the-dry-run-has-two-answers"><span class="card-k">Will this query even run?</span><span class="card-t">The dry run has two answers</span><span class="card-n">the field named for unsupported things was empty both times</span></a></li>
<li class="card"><a href="/mechanics/the-shape-wanted-an-integer"><span class="card-k">Why did xsd:integer reject my 5?</span><span class="card-t">The shape wanted an integer</span><span class="card-n">five fives, two engines, and six counts that disagree</span></a></li>
<li class="card"><a href="/mechanics/the-shape-that-was-off"><span class="card-k">It conforms — how many rules ran?</span><span class="card-t">The shape that was off</span><span class="card-n">one triple, and every term passes a rule that never ran</span></a></li>
<li class="card"><a href="/mechanics/where-the-time-goes"><span class="card-k">What is actually slow about loading RDF?</span><span class="card-t">Where the time goes</span><span class="card-n">the same bytes twice — 47× apart, and all of it one phase</span></a></li>
<li class="card"><a href="/mechanics/it-prints-the-same"><span class="card-k">The value is right there — why no rows?</span><span class="card-t">It prints the same</span><span class="card-n">four literals that display as 42 and never match</span></a></li>
<li class="card"><a href="/mechanics/two-files-one-graph"><span class="card-k">The bytes differ — did anything change?</span><span class="card-t">Two files, one graph</span><span class="card-n">three digests, three different questions</span></a></li>
<li class="card"><a href="/mechanics/nothing-rests-on-nothing"><span class="card-k">What stops it counting?</span><span class="card-t">Nothing rests on nothing</span><span class="card-n">the next step refuses</span></a></li>
<li class="card"><a href="/mechanics/shape-targets"><span class="card-k">How does a shape find work?</span><span class="card-t">The four ways a shape finds work</span><span class="card-n">one of four moves</span></a></li>
</ul>

## What reasoning is for {#reasoning}

<ul class="cards">
<li class="card"><a href="/mechanics/what-reasoning-added"><span class="card-k">What did the reasoner do?</span><span class="card-t">Facts you did not write</span><span class="card-n">three profiles</span></a></li>
<li class="card"><a href="/mechanics/domain-and-range"><span class="card-k">Is this where types are checked?</span><span class="card-t">Domain and range do not check anything</span><span class="card-n">two switches</span></a></li>
<li class="card"><a href="/mechanics/absence-is-not-denial"><span class="card-k">Does silence mean no?</span><span class="card-t">Absence is not denial</span><span class="card-n">one triple changes the answer</span></a></li>
</ul>

## Failure as a signal {#failure}

<ul class="cards">
<li class="card"><a href="/mechanics/the-loop"><span class="card-k">What stops a bad graph?</span><span class="card-t">The loop, and where it stops</span><span class="card-n">four runs, three refusals</span></a></li>
<li class="card"><a href="/mechanics/watch-it-carve"><span class="card-k">What did the slice leave behind?</span><span class="card-t">A slice has a rim</span><span class="card-n">nine, thirteen, fourteen</span></a></li>
<li class="card"><a href="/mechanics/sparql-becomes-sql"><span class="card-k">What runs my query?</span><span class="card-t">Where SPARQL becomes SQL</span><span class="card-n">read the statement first</span></a></li>
<li class="card"><a href="/mechanics/a-typo-compiles"><span class="card-k">Was that the data, or me?</span><span class="card-t">A typo compiles</span><span class="card-n">the tell is <code>= -1</code></span></a></li>
<li class="card"><a href="/mechanics/closure-is-a-fixpoint"><span class="card-k">When is reasoning done?</span><span class="card-t">Closure is a fixpoint</span><span class="card-n">78 → 114 → 124 → 124</span></a></li>
<li class="card"><a href="/mechanics/refusal-or-fault"><span class="card-k">Is this error about me?</span><span class="card-t">A refusal is not a fault</span><span class="card-n">thirteen codes, one branch</span></a></li>
<li class="card"><a href="/mechanics/typed-refusal"><span class="card-k">What do I do about it?</span><span class="card-t">Failure as a routing decision</span><span class="card-n">six results, four lanes</span></a></li>
<li class="card"><a href="/console/mcp-tools#refusals"><span class="card-k">Who said no?</span><span class="card-t">Policy, or the database</span><span class="card-n">what you dispatch on</span></a></li>
</ul>

## Check it yourself {#check}

<ul class="cards">
<li class="card"><a href="/mechanics/run-a-query-here"><span class="card-k">What if the docs could answer?</span><span class="card-t">Run a query here</span><span class="card-n">SPARQL, in your browser</span></a></li>
</ul>

## Still being written {#coming}

What a digest proves · designing shapes an agent can recover from. <span class="tag roadmap">roadmap</span>
