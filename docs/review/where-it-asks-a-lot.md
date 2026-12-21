---
title: "Where it asks a lot"
description: "A label that is wrong, a number shown twice under two names, a glyph nobody can read at nine pixels, and text reachable only by mouse. The findings, with what each one costs."
order: 5
outline: [2, 2]
---

# Where it asks a lot

<p class="page-q">What would I change?</p>

A review that only admires is a press release. Here are six findings, confirmed with the console's authors rather than guessed at from a picture, ordered by what each actually costs someone.

## 1. `TRIPLES` is not the triple count {#triples}

The status bar reads:

```
GRAPHS 151 · TRIPLES 65M · INFERRED 220K · TERMS 9.3M
```

`TRIPLES` is the **asserted** count. `INFERRED` is counted separately, and the two are **disjoint** — the graph holds 65M + 220K.

So the label is wrong rather than merely ambiguous. A reader who takes `TRIPLES 65M` as "this store holds 65 million triples" is off by the inferred count, and the field that would correct them is sitting next to it looking like a subset.

**The fix is a word.** `ASSERTED 65M · INFERRED 220K` is the same width and stops the misreading. It also matches what the rest of the system calls these — [`is_inferred` is a column](/lld/one-boolean-apart), and asserted-versus-inferred is the distinction the engine itself draws everywhere.

<span class="tag measured">confirmed with the console's authors</span>

<p class="fixed"><span class="fixed-k">fixed and released</span> Both top bars now call the asserted count <b>asserted</b>, not <b>triples</b>; inferred triples are counted apart, beside it. The tooltip reads <i>&ldquo;triples as loaded; the inferred ones are counted apart, beside it&rdquo;</i>, and text mode's bar carries the same change. <span class="tag shipped">console v0.5.0</span></p>

## 2. One number, two names {#agents}

The agents panel shows what looks like three figures about agents and is actually two:

| shown | means |
|---|---|
| `1 seen` (header) | agents seen since the console started |
| `AGENTS · 1` | **the same number** |
| `0 agents active · 5 min` | a call in flight, or seen in the last 300 seconds |

The first two are one quantity under two labels, a few centimetres apart. The third is the live one, and it is *also* in the top bar as `MCP 0 ACTIVE` — so the live count appears twice too.

And `seen` does not say **since when**. The answer is *since the console started* — the list lives in memory, holds up to 256 agents, and is gone on restart. That is a meaningful scope and nothing on screen carries it.

**The fix:** drop one of the duplicate pair, and put the window on the label — `seen since start · 1`.

<p class="fixed"><span class="fixed-k">fixed and released</span> Two numbers now, under two labels, each carrying its own scope: <b>seen since the console started</b> (in memory, up to 256, forgotten on restart) and <b>agents active in the last 5 minutes</b>. The panel head says whether <code>/mcp</code> is on or off instead of repeating a count. <a href="/console/mcp-agents#why">What the register is and is not</a>. <span class="tag shipped">console v0.5.0</span></p>

## 3. The folding is not adaptive, and I nearly said it was {#folding}

Worth reporting as a finding about the *documentation* rather than the interface, since I was the one taken in.

The same class map reads `59 classes · 103 links · 4 predicates folded, 1 hidden` on desktop and `54 classes · 88 links · 12 predicates folded` on a phone. The obvious inference is that density adapts to the viewport, and it is a flattering inference.

It is false. Folding is **per graph, stored in the browser, and never by width**. The two captures came from different origins, so they held different stored presets — one a default, one the user's own. Nothing in the pair says so.

<p class="lede">Two screenshots of the same view in different states, published side by side, will be read as one view behaving differently. The caption has to do the work, because the reader has no other source.</p>

The interface is not at fault here. The capture set is, and so was my reading of it.

## 4. The icon rail cannot be heard {#a11y}

Nine unlabelled icons down the left edge. The good news first: they are **native buttons**, they are in the tab order, Enter and Space work, and the SVGs are `aria-hidden` with the accessible name coming from a `title` attribute.

Two real faults remain:

- **the name appears on mouse hover only** — never on keyboard focus. Tab to a button and nothing tells you what it is.
- **open and closed is only a CSS class.** There is no `aria-pressed` or `aria-expanded`, so a screen reader cannot report whether the panel a button controls is currently open.

The second is the genuine accessibility defect: a toggle whose state is invisible to assistive technology is a control you can operate without knowing what you did. The first is a learnability problem that happens to land hardest on keyboard users.

Both are small changes — a focus-visible label, and one attribute reflecting state.

<p class="fixed"><span class="fixed-k">fixed and released</span> Each rail button now reports whether its panel is open (<code>aria-pressed</code>) and carries its name as an accessible label, and on keyboard focus that name appears beside the button rather than only on hover. The two halves got different fixes, which is right — the missing state was the accessibility defect, the hidden name the learnability one. <b>The icons are still bare at rest</b>, which was a deliberate choice and remains one. <span class="tag shipped">console v0.5.0</span></p>

## 5. A download arrow at nine pixels {#csv}

The control beside the results filter reads, to the eye, `± CSV`.

It is a download arrow drawn at 9px, and it does one thing: **export**. It saves the rows currently shown — after your filter and sort, in that order, which is a genuinely good behaviour — as a CSV file. Nothing imports CSV.

At that size the glyph is not legible as a direction, so a plus-minus is a reasonable misreading, and a plus-minus implies import. The word `CSV` next to it cannot disambiguate, because `CSV` is equally plausible as an import affordance.

**The fix is the word `export`,** or a glyph with room to be a glyph.

## 6. Prose reachable only by a mouse {#truncate}

[The thesis of this review](/review/it-tells-you-what-it-hid) is that this console names its omissions. Truncated text is where that habit stops, and the picture is split.

**Predicate rows do fine.** The full IRI is in a hover tooltip, and clicking selects the box whose card prints the IRI in full, wrapped. Two routes, one of which is a click.

**A term's words do not.** The label gets one line and the comment or definition gets four, and the full text is available **only in a hover tooltip**. There is nothing for touch, and nothing for keyboard.

So on a phone — a view the console otherwise supports — a definition longer than four lines is simply unreadable, and the ellipsis that marks it is the one omission in the whole interface that does not come with a way to see what was omitted.

<p class="fixed"><span class="fixed-k">fixed and released</span> A term's words, when cut, now offer <b>more</b> and then <b>less</b>, so touch and keyboard users can reach the whole definition. It appears only when the text is genuinely cut: <code>prov:Activity</code>'s 196-character definition gets the control, its 8-character label does not. <span class="tag shipped">console v0.5.0</span></p>

## Where they stand {#status}

Four of the six are fixed, with the wording recorded under each above, and all four are in the tagged **console v0.5.0** rather than sitting in a branch. This page carried them as *not yet released* until that was confirmed, because a review that closes its own findings on a promise is not a review.

| | finding | state |
|---|---|---|
| 1 | `TRIPLES` is not the triple count | fixed · <span class="tag shipped">v0.5.0</span> |
| 2 | one number, two names | fixed · <span class="tag shipped">v0.5.0</span> |
| 3 | the folding is not adaptive | a finding about this review, not the console |
| 4 | the icon rail cannot be heard | fixed · <span class="tag shipped">v0.5.0</span> |
| 5 | a download arrow at nine pixels | **open** |
| 6 | prose reachable only by a mouse | fixed · <span class="tag shipped">v0.5.0</span> |

Finding 5 stands as written, and so does the closing point below it. Neither was argued down; both were read and left.

<p class="behind"><span class="behind-k">what the shots show</span> The screenshots on these pages were taken before the fixes landed, so several still show the wording a finding is about. That is deliberate — a review page whose pictures have been quietly re-taken cannot be checked. Where a shot shows the old text, the finding above it says what it reads now.</p>

## What these add up to {#sum}

Three of the six were a word: `ASSERTED`, `export`, `seen since start`. One was an attribute. One was a focus style. One was a click target for text that needed a mouse.

None of them is a design flaw in the sense of a wrong decision about what to build. They are the residue of a tool built by people who know exactly what every number means — which is also, precisely, the reason nobody noticed that `TRIPLES` does not say asserted.

<p class="lede">The characteristic defect of an honest interface is a label that was never ambiguous to its author.</p>

---

<p class="pager"><a href="/review/the-method-is-on-screen">← The method is on screen</a> · <a href="/review/">The review</a> · <a href="/console/">The console →</a></p>
