---
title: "The walk that stopped"
description: "A property path is a bounded walk. Past the bound the rows it returns are still true, the set is short — and on an ASK, short becomes wrong."
order: 17
outline: [2, 2]
---

# The walk that stopped

<p class="page-q">Can a true answer be the wrong answer?</p>

Yes, and this is the one place on this site where it happens.

A property path — `?s ex:partOf+ ?o` — is not a lookup. It is a **walk**: step to the neighbours, step again from there, and keep going until nothing new appears. On a cyclic or deep graph that walk has to stop somewhere, so it has a bound. pgRDF's is `pgrdf.path_max_depth`, **64** by default, settable from 1 to 1024.

Everything the walk found before the bound is true. The problem is everything it did not.

<WatchItWalk />

## Short, and then wrong {#wrong}

Follow the badge across the six steps. The first two say **SHORT** — sixty-four of seventy, and a result set missing two members that belong in it. That is bad, but it is the ordinary kind of bad: a partial answer, recognisable as partial if you look.

The third says **WRONG**, and it is a different thing entirely.

```sparql
ASK { ex:n0 ex:partOf+ ex:n70 }
```

`ex:n0` *is* connected to `ex:n70`. The chain is seventy unbroken links and every one of them is in the graph. The walk gives up at sixty-four, finds no route, and returns `false`.

<p class="lede">A list that is short still contains only truths. A boolean that is short is a lie about the graph.</p>

There is no version of this where the caller can tell from the answer. `false` from a bounded walk and `false` from a genuinely disconnected pair are the same four letters.

## What saves you {#counter}

The counter.

Every call reports `path_depth_truncations` for **that call** — not a server total, not a session total, [not something another caller can race you on](/mechanics/every-row-was-true#boundary). Non-zero means a walk stopped early, so the answer in your hand is short, and if it is a boolean it may be inverted.

| what you got back | `path_depth_truncations` | what it means |
|---|---|---|
| rows | `0` | the whole answer, for this call |
| rows | `> 0` | **short** — members are missing |
| `true` | `0` or `> 0` | true either way; a found route is a route |
| `false` | `0` | genuinely not connected |
| `false` | `> 0` | **unsafe** — may be connected past the bound |

The row worth memorising is the last one. A `true` from a bounded walk is always sound, because finding a path proves the path exists. It is `false` that cannot be trusted without the counter, and `false` is the answer most workflows branch on.

## Make it refuse instead {#refuse}

The fourth step is the fix. One flag and the engine stops returning a partial answer at all:

```
complete = true   →   54000 · program_limit_exceeded
                      sparql: property path truncated at pgrdf.path_max_depth=64
```

A [typed refusal](/mechanics/typed-refusal), with the limit it hit named in the message. No rows, no boolean, nothing to misread — and `54000` is the standard SQL class for *program limit exceeded*, so it arrives as the same kind of object as every other refusal in the system.

In the engine's own settings this is `pgrdf.on_path_truncation`, with three positions: <span class="tag shipped">shipped</span>

| value | effect |
|---|---|
| `warn` *(default)* | return the partial result, and emit a `WARNING` |
| `error` | refuse with `54000` — nothing partial escapes |
| `count` | return the partial result silently; still counted in the stats |

For anything that decides something, use `error`. For exploration, `warn` and read the counter.

<p class="behind"><span class="behind-k">why there is a bound at all</span> Without one, a cycle makes the walk non-terminating and a dense graph makes it combinatorial. The bound is what lets a path query carry a predictable cost. The engine's choice is not to hide the bound but to <em>declare every time it bit</em>.</p>

## Where it stops biting {#materialize}

The last two steps start ten links in — sixty to go, sixty-four allowed — and the counter sits at zero. Nothing about the query or the data changed. Only the distance.

That is the practical shape of the fix: **shorten the walk, or remove it.** After [materialize](/mechanics/watch-it-reason) has run, a `+` or `*` over `rdfs:subClassOf` or `owl:sameAs` reads the inferred triples directly instead of walking the chain — the answer is the same and the query becomes an index lookup, with no depth to exceed. Reasoning does not just add conclusions; it turns a walk into a read.

<p class="go"><a href="/mechanics/one-word-two-thousand-rows">Watch one declaration do exactly that — and see what it costs →</a></p>

## Measured {#measured}

Seventy links, `ex:n0 … ex:n70`, one predicate, default settings.

| call | pgRDF | uncapped | `path_depth_truncations` |
|---|---|---|---|
| reached from `n0` | **64** | 70 | 1 |
| reached from `n10` | 60 | 60 | 0 |
| `ASK n0 → n70` | **`false`** | `true` | 1 |
| `ASK n10 → n70` | `true` | `true` | 0 |
| tail from `n0` | `n63`, `n64` | `n63`, `n64`, `n65`, `n70` | 1 |
| reached from `n0`, `complete=true` | `54000` | — | — |

The *uncapped* column is not a claim — it is answered live in your own browser by the figure above, over the same published file (`chain.nt`, seventy lines of N-Triples, served from this site), by an engine that has no depth cap at all. The two columns disagree, which is the point, and pgRDF flagged the disagreement on every row where it occurred. <span class="tag measured">measured</span>

---

<p class="pager"><a href="/mechanics/every-row-was-true">← Every row was true</a> · <a href="/mechanics/">All the mechanics</a> · <a href="/mechanics/typed-refusal">What a refusal carries →</a></p>
