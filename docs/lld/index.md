---
title: "How it is built"
description: "pgRDF's low-level design, read off the source rather than summarised: two tables, an interning dictionary, one partition per graph, and the reasons each of those is the way it is."
outline: [2, 2]
---

# How it is built

<p class="lede">An RDF store inside PostgreSQL is a small number of decisions about tables, and a long list of consequences. This section is the decisions, with the consequences attached.</p>

Everything here is read off pgRDF's own source and schema — the same files you can read — rather than described from the outside. Where a design choice has a reason, the reason is given, and where the reason was a measurement, the measurement is quoted.

<ul class="cards">
<li class="card"><a href="/lld/two-tables"><span class="card-k">What is actually stored?</span><span class="card-t">Two tables, and that is the store</span><span class="card-n">nine term slots, eight rows</span></a></li>
<li class="card"><a href="/lld/the-dictionary"><span class="card-k">Why integers?</span><span class="card-t">The dictionary</span><span class="card-n">and the 3,312-byte literal</span></a></li>
<li class="card"><a href="/lld/three-caches"><span class="card-k">How is interning fast?</span><span class="card-t">Three caches deep</span><span class="card-n">and one field that prevents corruption</span></a></li>
<li class="card"><a href="/lld/partitions-are-graphs"><span class="card-k">What is a graph, physically?</span><span class="card-t">A graph is a partition</span><span class="card-n">and a unique index makes it a set</span></a></li>
<li class="card"><a href="/lld/one-boolean-apart"><span class="card-k">Where do derived triples live?</span><span class="card-t">One boolean apart</span><span class="card-n">asserted and inferred, same table</span></a></li>
<li class="card"><a href="/lld/the-staged-loader"><span class="card-k">How does a bulk load work?</span><span class="card-t">Four phases, four backends</span><span class="card-n">because one function cannot commit twice</span></a></li>
<li class="card"><a href="/lld/what-a-digest-proves"><span class="card-k">Is this the same graph?</span><span class="card-t">What a digest proves</span><span class="card-n">bytes answer a different question</span></a></li>
<li class="card"><a href="/lld/counting-without-waiting"><span class="card-k">How many triples?</span><span class="card-t">Counting without waiting</span><span class="card-n">inserts, not updates</span></a></li>
<li class="card"><a href="/lld/the-stable-surface"><span class="card-k">What can this engine do?</span><span class="card-t">The stable surface</span><span class="card-n">ask it, do not probe it</span></a></li>
</ul>

## How to read this section {#reading}

Three habits will serve you better here than anywhere else on the site.

**Read the reason before the structure.** Almost nothing in this design is arbitrary, and almost nothing is clever for its own sake. The hash in the dictionary's uniqueness key is there because a real load died without it. The advisory lock around partition creation is there because two sessions deadlocked. Structure without the reason is trivia; with it, it is transferable.

**Notice which direction each guard fails in.** A recurring choice shows up over and over: when something cannot be guaranteed, pgRDF raises rather than degrades. The canonicalization budget refuses rather than returning an approximate digest. A term containing U+0000 refuses the whole load rather than storing something that breaks every later read. That is the same disposition the [mechanics](/mechanics/) describe from the outside, visible here as code.

**Remember what is local.** Dictionary ids are assigned in load order and belong to one database. They are not a name, not portable, and not something to store elsewhere. The thing that identifies a graph across copies is [its digest](/mechanics/), not its ids.

## What this section is not {#not}

It is not a performance claim. Figures appear here only where the source states a measurement, and they are labelled with the scale at which they were taken; the number of rounds reasoning takes or the time a load takes are properties of your data and your hardware, not of this page.

It is not a stability promise either. pgRDF publishes a **stable surface** — a classified manifest of every export, where `stable` means a removal or signature change is a breaking release, and `internal` means reachable but promised nothing. The table names on these pages are documented, and queryable, and still not part of that contract. Build on the functions.

---

<p class="pager"><a href="/mechanics/">← The mechanics</a> · <a href="/lld/two-tables">Two tables, and that is the store →</a></p>
