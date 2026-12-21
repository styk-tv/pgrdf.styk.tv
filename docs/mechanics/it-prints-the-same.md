---
title: "It prints the same"
description: "Four literals that display as 42 and never match each other. A literal in RDF is a lexical form, a datatype and a language tag — and showing it to you drops two of the three."
order: 23
outline: [2, 2]
---

# It prints the same

<p class="page-q">The value is right there on the screen. Why does the query find nothing?</p>

This is the most common wasted afternoon in RDF, and it is not a subtle
mistake. It is a mistake the display actively helps you make.

A literal is not a string. It is **three things at once**: a lexical form, a
datatype, and — for text — a language tag. Two literals are the same term only
when all three agree. Every interface that has ever shown you a literal showed
you the first one and threw the other two away.

<WatchItTell />

## Five terms, one appearance {#five}

| On the line | Datatype | What you see |
|---|---|---|
| `"42"` | `xsd:string`, implied | 42 |
| `"42"^^xsd:integer` | `xsd:integer` | 42 |
| `"42"^^xsd:decimal` | `xsd:decimal` | 42 |
| `"42"@en` | `rdf:langString`, tagged `en` | 42 |
| `ex:42` | none — it is a resource | *a name, not a value* |

A bare `"42"` is typed `xsd:string` whether anyone wrote that or not, so the
first row is not "untyped" — it is a fifth distinct kind of thing wearing the
same two characters.

## Why the language tag one is the cruellest {#lang}

`"42"@en` almost always arrives by accident. A loader with a default language,
a spreadsheet column marked as text, a CSV import that tagged everything —
and from then on the graph holds numbers that are, formally, English prose.

Nothing complains. The data looks perfect. Every exact-match query against a
number returns nothing, and the obvious debugging move — look at the value —
confirms that the value is there.

And `"42"@en` and `"42"@en-GB` are two more distinct terms, so a dataset
assembled from two sources can hold the same number under tags that never meet.

## The one that is not a value at all {#iri}

`ex:42` is a **name for a thing**. It is not the number 42, it has no
datatype, and no quoting will make the two match.

This matters more than it looks, because a column holding both is a column
with two vocabularies in it, and the two will never join. `isLiteral` and
`isIRI` are the only honest way to find out which you have — the printed form
will not tell you, and neither will the absence of errors.

## What to do about it {#what}

**Ask what it looks like, not what it is, while you are still exploring.**
`FILTER(STR(?v) = "42")` strips the datatype and the tag and compares what is
left. It brought all four literals back together in the figure above. It is
the right instrument for *finding out what you have* — and the wrong one for
production, because it will also match a value that merely resembles yours.

**Then look at the datatypes directly.** `datatype(?v)` on every object of a
predicate, grouped and counted, answers "is this column one type or four" in
one query. A predicate carrying three datatypes is almost always a loading
history rather than a modelling decision, and it is worth knowing before a
shape is written against it.

**Then constrain it.** `sh:datatype` is the SHACL constraint that stops this
recurring, and it is the clearest case on this site of
[validation being a next move rather than a
grade](/mechanics/typed-refusal): the report names the path, the value, and
`DatatypeConstraintComponent`, which is a specific instruction about a
specific node.

<p class="go"><a href="/mechanics/the-shape-wanted-an-integer">What a shape makes of all this →</a> · <a href="/mechanics/a-typo-compiles">A predicate that does the same thing →</a> · <a href="/mechanics/two-files-one-graph">Two files that are one graph →</a></p>

## The pattern underneath {#pattern}

Three pages on this site now describe the same shape:

- [a typo compiles](/mechanics/a-typo-compiles) — a misspelled predicate returns no rows, no error, no delay;
- [two files, one graph](/mechanics/two-files-one-graph) — a checksum reports a difference that is three characters of a name nobody chose;
- and this one — a value that is visibly present and unmatchable.

In all three the system is working correctly, answering the question it was
asked, and the answer is empty or wrong in a way that is indistinguishable
from a true one. None of them is caught by a type checker, a test that asserts
"no errors", or a human reading the output.

<p class="lede">The failures worth engineering against are not the ones that look like failures.</p>

---

<p class="pager"><a href="/mechanics/two-files-one-graph">← Two files, one graph</a> · <a href="/mechanics/">All the mechanics</a> · <a href="/mechanics/typed-refusal">Failure as a routing decision →</a></p>
