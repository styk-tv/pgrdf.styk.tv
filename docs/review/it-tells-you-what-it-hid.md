---
title: "It tells you what it hid"
description: "Five different views, five unprompted disclosures of what is not on screen. The pattern is consistent enough to be a policy."
order: 1
outline: [2, 2]
---

# It tells you what it hid

<p class="page-q">What is this view not showing me?</p>

Every interface that draws a graph has to leave things out. There is no honest alternative: a few hundred nodes is already past what a screen can carry, and a real graph is millions.

What is unusual is saying so.

## Five views, five disclosures {#five}

Each of these is printed in the chrome, unprompted, in the ordinary course of using the thing:

| view | what it prints |
|---|---|
| the catalog | `section · 6 of 57 · 1 hop` — and a `show all` |
| a class map | `59 classes · 103 links · 4 predicates folded, 1 hidden` |
| a term | `10 links out, 20 in · 14 predicates · 1 predicate hidden (14 links)` |
| a diff | `24 predicates and 6 classes differ · blank-node structures differ · 5 more not drawn` |
| results | `34 rows` in the header, `17 on the stage` beside the filter |

Read them together and the policy is obvious. **Every omission is counted, and the count is adjacent to the thing it is about.** Not in a settings panel, not behind a tooltip, not in documentation — in the line you are already reading to understand the view.

<figure class="shot">
  <a href="/console/2-1-class-map.light.jpg" class="light-only" title="Full size"><img src="/console/2-1-class-map.light.webp" alt="A class map of 59 classes, with the line above the stage reading: 59 classes, 103 links, 4 predicates folded, 1 hidden" width="960" height="542" loading="lazy" decoding="async"></a>
  <a href="/console/2-1-class-map.dark.jpg" class="dark-only" title="Full size"><img src="/console/2-1-class-map.dark.webp" alt="A class map of 59 classes, with the line above the stage reading: 59 classes, 103 links, 4 predicates folded, 1 hidden" width="960" height="542" loading="lazy" decoding="async"></a>
</figure>

## Why "folded" and "hidden" are two words {#two-words}

Look again at `4 predicates folded, 1 hidden`. Two different things, counted separately, and the distinction is doing work.

**Folded** means collapsed into something you can see — the edges are represented, bundled. **Hidden** means not drawn at all. A reader who conflates them would believe the stage contains a representation of everything, which is true of the first and false of the second.

Most interfaces would have printed `5 predicates simplified` and been done. The extra word is the difference between *this is compressed* and *this is absent*, and those have different consequences for anyone about to conclude something from the picture.

## The results number that matters {#stage}

`34 rows · 5 ms` in the panel header. `17 on the stage` beside the filter.

Half the result set is not drawn. A tool that printed only the first number would be telling the truth, and a user who read the stage as the answer would be wrong — the most ordinary kind of wrong there is, where nothing is broken and the picture is simply not the data.

Printing both, three centimetres apart, costs nothing and closes the gap.

<p class="lede">The gap between what was returned and what was drawn is where every graph-visualisation misunderstanding lives. Naming the gap is most of the fix.</p>

## Why this matters more here than elsewhere {#why}

Because of what the rest of this site is about.

[A pass that means nothing](/mechanics/empty-pass) is a true verdict over an empty selection. [A vacuous validation](/mechanics/vacuous-verdict) is `conforms: true` with zero focus nodes. [A typo compiles to `predicate_id = -1`](/mechanics/sparql-becomes-sql#minusone) and returns zero rows, correctly. Every one of those failures is a *true statement about a smaller thing than you thought you were asking about*.

The defence is always the same: read coverage, then read the answer. A number next to the picture saying how much of the picture there is.

This console has that defence built into its chrome rather than written in its manual. Which is, as far as I can tell, the main reason it is worth reviewing at all.

## Where the habit lapses {#lapse}

It is not perfectly consistent, and the exceptions are worth naming.

The class inspector truncates a definition mid-sentence — `processing, transforming, modifying,…` — and the ellipsis is the only signal. Unlike every count above, there is no indication of **how much** was cut, and unlike `1 predicate hidden (14 links)`, nothing adjacent says what to press.

A predicate row truncates visually too — `prov:qualifiedCommunication prov:Communicati…` — but that one is only a display limit: the full IRI is in a tooltip, and a click selects the box whose card prints it wrapped. Two routes out.

The term's own words have [one route, and it needs a mouse](/review/where-it-asks-a-lot#truncate). That is a small inconsistency in a UI whose whole character is the opposite, which is exactly why it stands out. The rule everywhere else is *name the omission and size it*. Prose gets an ellipsis and nothing else.

---

<p class="pager"><a href="/review/">← The review</a> · <a href="/review/named-by-it-said-so">“Named by — it said so” →</a></p>
