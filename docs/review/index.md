---
title: "A design review of the console"
description: "Not a tour — a review. What the interface gets right, what it asks of you, and the one habit running through every screen."
outline: [2, 2]
---

# A design review of the console

<p class="lede">Most tools for looking at a graph show you what they found. This one shows you what it found <em>and what it left out</em>, in almost every view, without being asked. That habit is the review.</p>

[The console section](/console/) is a tour: here is each screen and what it does. This is the other thing — an assessment. What is unusually good, what is ordinary, and where the interface asks more of you than it should.

<ul class="cards">
<li class="card"><a href="/review/it-tells-you-what-it-hid"><span class="card-k">The thesis</span><span class="card-t">It tells you what it hid</span><span class="card-n">five views, five disclosures</span></a></li>
<li class="card"><a href="/review/named-by-it-said-so"><span class="card-k">The best detail</span><span class="card-t">“Named by — it said so”</span><span class="card-n">a field that labels its own evidence</span></a></li>
<li class="card"><a href="/review/coverage-in-the-chrome"><span class="card-k">Shapes</span><span class="card-t">Coverage in the chrome</span><span class="card-n">and zeroes that refuse to hide</span></a></li>
<li class="card"><a href="/review/the-method-is-on-screen"><span class="card-k">Diff</span><span class="card-t">The method is on screen</span><span class="card-n">limitation included</span></a></li>
<li class="card"><a href="/review/where-it-asks-a-lot"><span class="card-k">The criticism</span><span class="card-t">Where it asks a lot</span><span class="card-n">density, labels and a wall of numbers</span></a></li>
</ul>

## How this review was done, and what that rules out {#method}

Stated plainly, because a review that hides its method is reviewing itself.

**What I examined.** Twenty-five captures of the console, each in a light and a dark theme, at a desktop width and one at phone width — the set the console's own authors assembled and handed over. I read every one, and the specific readings on these pages are quoted from what is visible in them.

**What I checked with its authors.** Six questions I could not answer from an image — what `TRIPLES` counts, what the three agent numbers mean, whether the folding adapts to the viewport, whether the icon rail is keyboard-reachable, whether `± CSV` imports, and whether truncated text can be expanded. Every finding on [the criticism page](/review/where-it-asks-a-lot) carries their answer rather than my inference, and one flattering reading of mine turned out to be [simply wrong](/review/where-it-asks-a-lot#folding).

**What I did not do.** I did not run the console. So this is a review of the interface *as captured*, not of the product in use, and three things are therefore **not assessed**:

- how it feels — latency, interaction, whether the graph stage is pleasant to drag around
- how it behaves under stress — a graph far larger than the one shown, a slow query, a dropped connection
- what its error states look like, beyond the ones that happen to appear in a capture

Those are not small omissions. A UI can photograph beautifully and be miserable at 200 ms of lag. Read everything here as *the interface says this*, not *the console does this*.

**The one thing a static review is unusually good for** is the thing this review is about: whether the interface is honest on its face. You can read that off a still image, because it is in the words the UI chose to print.

## The verdict, up front {#verdict}

The console is built by someone who thinks an interface that omits something has an obligation to say so. That shows up in the chrome of nearly every view, in the specific numbers it chooses to print, and once — in [the agents panel](/review/named-by-it-said-so) — in a field that names the quality of its own evidence.

Against that, it is **dense**, **heavily monospaced**, and carries [six findings](/review/where-it-asks-a-lot) — of which three are a single wrong or missing word, one is a missing ARIA attribute, and one is a paragraph of prose you cannot read without a mouse. The largest is a status-bar label that says `TRIPLES` for a number that counts only the asserted ones.

Those costs fall hardest on exactly the person the honesty is meant to protect: someone who does not yet know what they are looking at.

One consistent weakness runs under all of it, and it is narrower than my first draft claimed: the console [ranks by order, not by weight](/review/the-method-is-on-screen#weight). Across a list it sorts what you came for to the top; inside a panel every row sits at one visual level, including the sentence that matters most.

It is a tool that respects an expert. [Whether it is kind to a beginner](/review/where-it-asks-a-lot) is a separate question, and the answer is mixed.

---

<p class="pager"><a href="/console/">← The console</a> · <a href="/review/it-tells-you-what-it-hid">It tells you what it hid →</a></p>
