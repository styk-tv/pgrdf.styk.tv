---
title: "The shape wanted an integer"
description: "Five releases, five versions, every version the number five. sh:datatype tests two things, not one — and the set that conforms depends on which engine loaded the file."
order: 23
outline: [2, 2]
---

# The shape wanted an integer

<p class="claim measured">measured · pgRDF 0.6.44 · ontosys 0.22.4 · five releases, one shape, six counts</p>

You wrote `sh:datatype xsd:integer`. Your data says `5`. It failed.

This is the most common hour lost in a validation pipeline, and the reason is
not in the shape and not in the data.

That a literal is three things — a lexical form, a datatype, a language tag —
and that two literals are the same term only when all three agree, is the
groundwork, and [it prints the same](/mechanics/it-prints-the-same) lays it out
with four literals that all display as 42. This page is what happens when a
*shape* is pointed at such a column, and then when a *second engine* reads the
same file.

Below are five releases. Every one states a version. Every version is the
number five.

<WatchItType />

## Five fives

The file is ten triples and 996 bytes, and it was never edited between any two
steps above. Written out, the versions are:

| | as written | datatype IRI | lexical form |
|---|---|---|---|
| `ex:r1` | `"5"` | `xsd:string` — a plain literal is a string | `5` |
| `ex:r2` | `"5"^^xsd:integer` | `xsd:integer` | `5` |
| `ex:r3` | `"5"^^xsd:int` | `xsd:int` | `5` |
| `ex:r4` | `"05"^^xsd:integer` | `xsd:integer` | `05` |
| `ex:r5` | `"five"^^xsd:integer` | `xsd:integer` | `five` |

Three of the five render as the identical string `5`. A human reading a JSON
answer, or a log line, or a table in a console, sees five fives.

## What the shape actually tests

SHACL's definition of `sh:datatype` is two conditions, not one:

> A literal matches a datatype if the literal's datatype has the same IRI
> **and**, for the datatypes supported by SPARQL 1.1, is **not an ill-typed
> literal**.

Same IRI, *and* a lexical form the datatype accepts. Run it against
`xsd:integer` and three of the five fail, each for a different one of those
reasons:

| | why it failed |
|---|---|
| `ex:r1` | wrong IRI — nobody wrote a datatype, so it is a string |
| `ex:r3` | wrong IRI — `xsd:int` is a different IRI from `xsd:integer` |
| `ex:r5` | right IRI, ill-typed — `five` is not in the lexical space of `xsd:integer` |

All three come back with the same message: `Expected Datatype: xsd:integer`.
Measured: five focus nodes, three results, `conforms: false`, 2.666 ms.

`ex:r3` is the one that costs the hour. In most programming languages an
integer is an `int`, and `xsd:int` is right there in the same namespace,
spelled almost the same. In XSD, `xsd:int` *is* a restriction of `xsd:integer` —
a 32-bit one. But `sh:datatype` compares IRIs, and does not follow the
restriction hierarchy. The W3C working group's own requirements page records
this as a deliberate, and contested, reading. The spec's worked example for
`sh:datatype` uses exactly this pair.

<p class="behind"><span class="behind-k">reproduced</span> The SHACL specification's own example for this constraint has <code>"23"^^xsd:integer</code> conforming while <code>"twenty two"</code> and <code>"23"^^xsd:int</code> fail. pgRDF returns that example verbatim. The fixture above is the spec's example plus the case it omits — a right IRI over a lexical form that is not a number.</p>

## Where the engines part company

Then the figure asks the same questions of a second engine, and the numbers stop
agreeing. The same bytes — the published file's SHA-256 is the digest pgRDF's
content-addressed admission accepted for the import, so this is not a
transcription of the data but the data.

| the question | pgRDF 0.6.44 | ontosys 0.22.4 |
|---|---|---|
| releases stating a version | 5 | 5 |
| `COUNT(DISTINCT ?v)` | **5** | **3** |
| releases found by the literal `5` | **1** | **3** |
| values whose `datatype()` is not `xsd:integer` | **2** | **1** |

pgRDF keeps the five literals apart, because by the letter of RDF they are five
different terms. ontosys folded `ex:r2`, `ex:r3` and `ex:r4` into one term when
it loaded the file: it promoted `xsd:int` to its primitive `xsd:integer`, and
rewrote the lexical form `05` to its canonical `5`. After that, three rows hold
one term and the counts follow.

Neither engine is lying and neither is a defect. They stored different things
from the same bytes, and each is honouring a different clause of the same
family of specifications — one the definition of literal term equality, the
other the canonical mapping a datatype defines for its own value space. RDF's
own text acknowledges the gap directly, with an example it could have taken
from the table above: `"1"^^xsd:integer` and `"01"^^xsd:integer` have the same
value and are not the same term.

What follows from it is not a matter of taste. **If the software that loads your
graph is not the software that validates it, the set of nodes that conforms is
not a property of your shapes.** It is a property of the pair.

## A guard you write yourself is a different guard

The fifth step is the one worth taking away. Faced with a datatype rule, the
reflex is to write it in SPARQL:

```sparql
SELECT (COUNT(*) AS ?wrongType) WHERE {
  ?r ex:version ?v
  FILTER(datatype(?v) != xsd:integer)
}
```

The shape found three bad versions. This filter finds two on the bench and one
in the browser. Neither number is three, and the one it cannot see on either
engine is `ex:r5` — whose datatype IRI is exactly `xsd:integer`, and whose value
is the word *five*.

The filter tests one of the two conditions. `sh:datatype` tests both. A
hand-rolled type guard that looks complete will pass ill-typed literals
through for as long as you keep it, silently, with a green check beside it —
and the row it lets through is the one that breaks whatever consumes the number.

## One IRI, and the survivors swap

The last step changes three characters in the shape: `xsd:integer` becomes
`xsd:int`. Four of the five releases now fail, and the only one that conforms
is `ex:r3` — the one that failed first.

No data moved. No migration ran. Nothing in the graph was touched. The set of
releases the pipeline accepts is now disjoint from the set it accepted a moment
before, and both runs report the same verdict word, `VIOLATIONS`, over the same
five focus nodes.

<p class="behind"><span class="behind-k">measured</span> <code>xsd:integer</code> → 5 focus nodes, 3 results, 2.666 ms. <code>xsd:int</code> → 5 focus nodes, 4 results, 2.106 ms. Same data graph, same ten triples, same lifecycle state. Both <code>conforms: false</code>, and <code>filter_clauses_dropped: 0</code> on every query above, so each filter named here actually ran.</p>

## What to do about it

Four things, in the order they pay off.

**Write `xsd:integer`, not `xsd:int`.** Unless you specifically mean a 32-bit
value and your consumers enforce that, the unbounded type is the one almost
every shape intends and almost every serialiser emits. The same applies to
`xsd:decimal` over `xsd:float`, and to `xsd:dateTime` over `xsd:date`.

**Canonicalise on the way in, deliberately, once.** `"05"` and `"5"` are the
same number and different terms. If your loader does not normalise them, two
rows that should be one will survive every `DISTINCT` you run. If it does
normalise, know that it does, because then `COUNT(DISTINCT)` is not counting
what the file says.

**Do not reimplement `sh:datatype` in SPARQL.** A `datatype(?v) != …` filter is
half the rule. If you need the check in a query, it has to test the lexical form
too, and at that point you are writing the constraint component badly instead of
calling it.

**Pin the pair.** Record which engine loaded the graph alongside which engine
validated it. pgRDF stores the shapes digest and the engine's materialization
state beside every verdict for this reason: a verdict is only reproducible
against a named reader.

<p class="go"><a href="/mechanics/the-shape-that-was-off">The other way a green verdict means nothing →</a> · <a href="/mechanics/two-files-one-graph">Three digests, three different questions →</a></p>
