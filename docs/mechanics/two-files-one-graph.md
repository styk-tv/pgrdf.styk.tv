---
title: "Two files, one graph"
description: "Three digests over the same pair of files disagree with each other, because they were never answering the same question. Only one of them is allowed to say the graphs are the same."
order: 22
outline: [2, 2]
---

# Two files, one graph

<p class="page-q">The bytes differ. Does that mean anything changed?</p>

Almost every pipeline answers this with a checksum, and a checksum is the
wrong instrument. Not approximately wrong — wrong in a specific, nameable
way, and it fails in the direction that costs the most: it reports a
difference where there is none, so the expensive work downstream runs again
for nothing.

Here are two files. Step through them, then read what three different digests
say about the pair.

<WatchItMatch />

## What actually differs {#differs}

Both files hold the same seven statements. One of the three subjects is a
**blank node** — a thing the data talks about without giving it a name. RDF
has to write *something* on the line, so the serialisation invents a local
label. File A's parser produced `_:b0`. File B's produced `_:zz9`.

That label is not data. It is scoped to the file, it means nothing outside it,
and two tools reading the same input are free to choose differently. The graph
is identical either way.

Now export both through the engine in **canonical** N-Triples — byte-sorted,
every line in one fixed shape. The two exports come back line for line
identical, except in three places:

```text
same.a.nt                            same.b.nt
ex:alice ex:worksOn  ex:apollo .     ex:alice ex:worksOn  ex:apollo .
ex:alice foaf:knows  _:b0 .          ex:alice foaf:knows  _:zz9 .      ←
ex:alice foaf:name   "Alice" .       ex:alice foaf:name   "Alice" .
ex:bob   foaf:knows  ex:alice .      ex:bob   foaf:knows  ex:alice .
ex:bob   foaf:name   "Bob" .         ex:bob   foaf:name   "Bob" .
_:b0     ex:worksOn  ex:apollo .     _:zz9    ex:worksOn  ex:apollo .  ←
_:b0     foaf:name   "Carol" .       _:zz9    foaf:name   "Carol" .    ←
```

490 bytes against 493. The difference is **three characters**, appearing three
times, in a name that carries no meaning.

<p class="behind"><span class="behind-k">measured</span> Both files imported through the console's MCP surface on 2026-12-21 and compared with <code>pgrdf_fingerprint</code>. Source digests <code>41ac3699…</code> and <code>ad93842c…</code>; source sizes 490 and 493 bytes; the engine's own exports verified against its manifest. <span class="tag measured">measured</span></p>

## Three digests, three different questions {#three}

The engine does not offer *a* digest. It offers three, and it **labels every
one of them with its method**, because a digest with its method stripped off
is a number you cannot reason about.

| Method | Question it answers | On this pair |
|---|---|---|
| `sha256-of-canonical-ntriples` | are these the same **bytes**? | **DIFFERENT** |
| `rdfc-1.0-sha256` | are these the same **graph**? | **EQUAL — and that is a proof** |
| `pgrdf-fd1-sha256` | do these have the same **shape**? | equal — evidence only |

All three are correct. They disagree because they were asked different things.

The first is the one a build system reaches for by reflex, and on this pair it
is **right about bytes and useless about meaning**. It did its job. Its job was
not the one you had.

## The asymmetry in the third one {#asymmetry}

The structural digest is the one worth being careful with, because it is the
one that looks like the others and is not.

- **Unequal is conclusive.** Two graphs with different structural digests are
  different graphs. No further reading required.
- **Equal is only evidence.** Two graphs can share a structural digest without
  being the same graph. It narrows the field; it does not close it.

So the two directions carry different weight, and a comparison that treats
"equal" as a verdict is reading a hint as a proof. The engine says so in the
result itself — it returns the word *evidence* beside the number rather than
leaving you to remember.

::: tip THE RULE THAT FOLLOWS FROM THIS
Never compare digests across methods. A `rdfc-1.0-sha256` and a
`pgrdf-fd1-sha256` over the same graph are different numbers, and finding them
unequal tells you nothing at all. The method is part of the value.
:::

## Why this is the failure-shaped version of the story {#failure}

A checksum mismatch is the most agreeable kind of wrong answer. It is fast, it
is deterministic, it is reproducible, and it is **confidently about the wrong
object**. Nothing in a pipeline will ever flag it, because from the pipeline's
point of view nothing went wrong: a comparison was requested, a comparison was
performed, a difference was found.

What it costs is quiet. A re-materialization that was not needed. A cache that
never hits. A review asking what changed, answered with a diff showing three
characters of a name nobody chose. The system is not broken; it is answering a
question nobody meant to ask, every time, for as long as it runs.

The cure is not a better checksum. It is that the thing answering must say
**which question it answered**, so that reading the answer wrongly takes
effort instead of taking none.

<p class="go"><a href="/mechanics/a-typo-compiles">The other failure that looks like an answer →</a> · <a href="/v0.6/identity/">How identity is recorded in the manifest →</a></p>

---

<p class="pager"><a href="/mechanics/a-typo-compiles">← A typo compiles</a> · <a href="/mechanics/">All the mechanics</a> · <a href="/mechanics/refusal-or-fault">A refusal is not a fault →</a></p>
