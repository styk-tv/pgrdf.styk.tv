---
title: "Coverage in the chrome"
description: "The shapes panel counts how many shapes have a target before it shows you anything, prints zero-count groups rather than hiding them, and refuses to validate until you have chosen what to validate."
order: 3
outline: [2, 2]
---

# Coverage in the chrome

<p class="page-q">Do these shapes actually constrain anything?</p>

This is [the question the whole site is about](/mechanics/empty-pass), and the shapes panel answers it in its second line, before you have scrolled or clicked anything.

```
SHACL LAYERS                              shapes
2 SHAPES · 2 WITH A TARGET
```

<figure class="shot">
  <a href="/console/4-1-shacl-panel.light.jpg" class="light-only" title="Full size"><img src="/console/4-1-shacl-panel.light.webp" alt="The SHACL layers panel: two shapes, two with a target, constraint groups by kind with empty ones shown, and a disabled validate button" width="960" height="542" loading="lazy" decoding="async"></a>
  <a href="/console/4-1-shacl-panel.dark.jpg" class="dark-only" title="Full size"><img src="/console/4-1-shacl-panel.dark.webp" alt="The SHACL layers panel: two shapes, two with a target, constraint groups by kind with empty ones shown, and a disabled validate button" width="960" height="542" loading="lazy" decoding="async"></a>
</figure>

Two numbers where most tools print one. *How many shapes are here* is inventory. *How many of them select anything* is coverage, and it is the number that decides whether a `conforms: true` from this shapes graph will mean anything at all.

## The zeroes that refuse to hide {#zeroes}

The constraints are grouped by kind, and three of the six groups are empty:

```
TARGETS · 2
CARDINALITY · 2
VALUE TYPE · 3
VALUE RANGE & STRING · 0     none in this graph
ENUMERATIONS & LOGIC · 0     none in this graph
PROPERTY PAIRS & SPARQL · 0  none in this graph
```

Half the panel is taken up saying that nothing is there.

Every instinct in interface design says to collapse those — the panel would be shorter, tidier, and would scan faster. And it would quietly answer a question nobody asked, because a reader looking at three populated groups has no way to know whether the other three are empty or absent.

<p class="lede">“None in this graph” and “this kind of constraint does not exist” look identical when you hide the empty row. They are completely different facts about your shapes.</p>

A reviewer who sees `VALUE RANGE & STRING · 0` learns that nothing bounds any value in this shapes graph, which is actionable. A reviewer who sees no such group learns nothing and feels informed, which is worse than learning nothing.

## The lens says what it selected, here {#lens}

The chip above the stage:

```
lens · http://example.org/demo/shapes · 1 target · 0 on the stage
```

One target declared. **Zero on the stage.** The shapes have a target, and right now it selects nothing in what you are looking at.

That is the [vacuous verdict](/mechanics/vacuous-verdict) condition, visible in the chrome before anyone runs anything. The panel is not waiting for a validation to report that nothing would be judged — it is saying so while you are still deciding whether to press the button.

## The button that stays off {#button}

At the foot of the panel:

```
VALIDATE A DATA GRAPH AGAINST THESE SHAPES
[ choose a data graph… ▾ ]
[ VALIDATE ]                                  ← disabled
```

You cannot press it until you have said what to validate. The [lifecycle](/mechanics/the-loop) is enforced in the chrome, not only at the API, so the refusal arrives as a button you cannot press rather than as an error after you pressed one.

That is the right order. A disabled control teaches the rule; a typed refusal after the fact merely enforces it.

## And one line admitting the limits {#enforces}

At the very bottom, a disclosure:

```
▸ what this engine enforces
```

Not every SHACL construct is evaluated in every mode. A panel that listed shapes and offered a validate button without that link would imply complete coverage of the specification, and the implication would do the lying rather than any sentence.

It is one collapsed line, and it is the difference between a tool that shows you SHACL and a tool that shows you *what this engine does with SHACL*.

## The reservation {#reservation}

The panel is excellent and it is also the densest thing in the interface. Six group headings, counts on each, two-line entries, a toggle pair, a select and a button, all in a column perhaps 260 pixels wide, all in monospace.

Everything on it earns its place. That does not mean a newcomer can read it, and nothing in the panel helps them triage: header counts, then where they apply, then verdicts, then the constraint layers, every row at the same visual level and no *start here*.

This is the console's [one consistent weakness](/review/the-method-is-on-screen#weight), and it is narrower than it looks — the console ranks **by order** all over the place, and almost never **by weight**. Within a panel, completeness without hierarchy is its own kind of inaccessible.

---

<p class="pager"><a href="/review/named-by-it-said-so">← “Named by — it said so”</a> · <a href="/review/">The review</a> · <a href="/review/the-method-is-on-screen">The method is on screen →</a></p>
