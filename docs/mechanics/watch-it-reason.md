---
title: "Watch it reason over ten triples"
description: "One small file, three rounds, six steps. Each step names the file and the query, and your browser re-asks the same question of the same file and says whether the answer matches."
order: 2
outline: [2, 2]
---

# Watch it reason over ten triples

<p class="page-q">What does reasoning actually do to a graph?</p>

Ten triples, small enough to read in full. Each step draws what the graph holds, names the published file it holds it in, and shows the question that finds it — with the answer as it was when this page was built.

As the figure plays, **your browser asks the same file the same question** and says whether its answer matches.

<WatchItRead />

<p class="behind"><span class="behind-k">every file here is real</span> <a href="/graphs/tiny.r0.nt"><code>tiny.r0.nt</code></a>, <a href="/graphs/tiny.r1.nt"><code>tiny.r1.nt</code></a> and <a href="/graphs/tiny.r2.nt"><code>tiny.r2.nt</code></a> are published beside this page — 10, 16 and 18 triples. The rounds were computed by applying the rules to the one before it. Download any of them and check. <span class="tag measured">measured</span></p>

## The step worth stopping on {#bob}

Step three. **Bob has no type at all.**

Read the file: he has a name, and he works on a project. Nobody wrote `ex:bob a` anything. Ask the graph what he is and it answers nothing, correctly.

Then round one runs and Bob is a `foaf:Person` — not because anyone said so, but because `ex:worksOn` declares that [its subjects are Persons](/mechanics/domain-and-range), and Bob uses it.

<p class="lede">A property's domain is not a check on who may use it. It is a statement about who anyone using it must be — and reasoning takes that literally.</p>

The same rule reaches the other end: `ex:apollo` becomes an `ex:Project` because it is the object of a property whose range says so. Two things typed by a rule about a predicate, neither of them mentioned in a type statement anywhere.

## Why there is a second round {#second}

`foaf:Person rdfs:subClassOf foaf:Agent` sits in the file from the start, and in round one it does nothing — because there are no Persons yet for it to act on.

Round one makes two. Round two then turns both into Agents.

Nothing about round two could have happened first. [That is what makes closure a fixpoint](/mechanics/closure-is-a-fixpoint) rather than a pass: the output of a round is the input to the next one, and you are finished only when a full round adds nothing.

Round three is that round. It is not wasted work — it is the only evidence the answer is complete.

## About the live check {#check}

The green line is not decoration, and it is worth being precise about what it does and does not establish.

**What it does.** It fetches the named file over HTTP, runs the stated SPARQL against it in a Web Worker using [ontosys](https://www.npmjs.com/package/ontosys) compiled to WebAssembly, and compares the rows to the ones printed beside it. Nothing is sent anywhere; the file comes from this origin and the query runs on your machine.

**What it does not.** It is not pgRDF. pgRDF is a PostgreSQL extension and does not run in a browser. The *files* are what pgRDF's rules produce; the *querying* here is a second engine agreeing about what those files contain.

So a tick means: the triples really are in that file, and two independent SPARQL implementations read them the same way. It does not mean a browser just reasoned — [the reasoning happened when the files were made](/mechanics/closure-is-a-fixpoint).

<p class="lede">A figure that states a number and cannot re-derive it is asking for trust. A figure that re-derives it in front of you is asking for a few milliseconds instead.</p>

If your browser has no WebAssembly or no Workers, the line says so and the stated answers remain — labelled as stated, not as checked.

## What the stage leaves out {#omit}

Two kinds of edge are in the graph and not drawn: `ex:alice ex:worksOn ex:apollo`, and the two `ex:staffedBy` edges that round one derives from the `owl:inverseOf` axiom.

They are named under the stage rather than quietly dropped, because the whole argument of [the pass that means nothing](/mechanics/empty-pass) is that a picture of part of a graph, presented as the graph, is how people reach confident wrong conclusions. A figure on this site does not get to make that mistake.

<p class="go"><a href="/mechanics/run-a-query-here">Ask your own questions, against the bigger graph →</a></p>

---

<p class="pager"><a href="/mechanics/">All the mechanics</a> · <a href="/mechanics/closure-is-a-fixpoint">Closure is a fixpoint →</a></p>
