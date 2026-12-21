---
title: "A report is a list of reasons"
description: "What SHACL validation actually returns: not a mark against every node, but one row per thing that went wrong, each naming the node, the path and the constraint that produced it."
order: 2
outline: [2, 2]
---

# A report is a list of reasons

<p class="page-q">What does validation actually hand back?</p>

The rest of this section is about the edges of validation — [passes that
judged nothing](/mechanics/empty-pass), [verdicts for the empty
case](/mechanics/vacuous-verdict), [the engine refusing to
answer](/mechanics/strict-mode). Before any of that is worth reading, it helps
to watch the ordinary case work.

One shape. Three people. Two of them wrong, in two different ways.

<WatchItJudge />

## The report, as it came back {#report}

That is a real run. Here is what pgRDF returned for it, trimmed only of the
graph ids:

```json
{
  "conforms": false,
  "mode": "pgrdf",
  "results": [
    {
      "focusNode": "http://example.org/carol",
      "resultPath": "http://example.org/worksOn",
      "value": "http://example.org/teatime",
      "resultMessage": "worksOn must point at a Project",
      "resultSeverity": "sh:Violation",
      "sourceConstraintComponent": "http://www.w3.org/ns/shacl#ClassConstraintComponent"
    },
    {
      "focusNode": "http://example.org/bob",
      "resultPath": "http://xmlns.com/foaf/0.1/name",
      "value": null,
      "resultMessage": "every person needs a name",
      "resultSeverity": "sh:Violation",
      "sourceConstraintComponent": "http://www.w3.org/ns/shacl#MinCountConstraintComponent"
    }
  ]
}
```

Two results, three focus nodes. Alice is not in it.

## Read one row {#one-row}

Every field in a result is there to answer a different question, and together
they are enough to act without going back to look:

| Field | The question it answers |
|---|---|
| `focusNode` | **Which node?** The thing being judged — not the triple, the node. |
| `resultPath` | **Where on it?** The property the constraint was walking. |
| `value` | **What was there?** The offending term, when there was one. |
| `sourceConstraintComponent` | **Which rule?** `MinCount`, `Class`, `Datatype`, and so on — the kind of wrongness. |
| `resultMessage` | **In what words?** Whatever the shape's author wrote. |
| `resultSeverity` | **How bad?** `sh:Violation` here; shapes can also say `Warning` or `Info`. |

An agent handed that row does not need to guess. `focusNode` plus `resultPath`
is an address. `sourceConstraintComponent` is a type it can branch on. The
message is for the human who reads the log afterwards.

## The null is not a gap in the data {#null}

Bob's result carries `"value": null`, and Carol's carries a value. That
difference is the two constraints being different in kind.

A **class** constraint fails *because of something*: `ex:teatime` was there, it
was walked to, and it turned out to be a Ritual. The engine can hold it up and
name it.

A **cardinality** constraint fails *because of nothing*: the engine followed
`foaf:name` from Bob and arrived nowhere. There is no term to name, and
inventing one would be a lie. The absence is the entire finding.

::: tip WHY IT MATTERS FOR ROUTING
Code that assumes every result has a `value` will crash on exactly the
violations that mean "you forgot something" — which, in a loading pipeline, are
most of them.
:::

## Passing is silent {#silent}

Alice satisfied both property shapes, and the report does not mention her. This
is not an omission; it is what a report is.

The instinct from test frameworks is wrong here. A test suite prints a line per
test, pass or fail, and the count of passes is meaningful. A SHACL report
prints a line per *reason*, and a node with no reasons produces no line. If
three thousand nodes are fine and one is not, the report has one row.

Which is also why the row count tells you nothing about coverage. Two results
could mean two problems among three nodes, as here — or two problems among
three million, or two problems in a run where [the shapes reached
nothing](/mechanics/empty-pass) and those two came from somewhere else entirely.
The number you need beside it is how many nodes were in scope, and pgRDF
reports that separately: **3 focus nodes, 1 target class**.

## The boolean is the part you cannot use {#boolean}

The last step of the figure asks the same graph a yes/no question, and gets
`true` — there is at least one person without a name. That is the shape of
`conforms: false`.

It is a correct answer and an almost useless one. It is identical for a graph
with one typo and a graph that is entirely wrong. Everything that makes the
failure *addressable* — which node, which path, which rule, which value — lives
in the rows underneath it.

A pipeline that branches on `conforms` alone has thrown that away and will have
to go looking again. A pipeline that reads the rows already knows where to go.

<p class="trail"><a href="/mechanics/empty-pass">The pass that means nothing</a> → <a href="/mechanics/vacuous-verdict">A verdict for the empty case</a> → <a href="/mechanics/typed-refusal">Failure as a routing decision</a></p>
