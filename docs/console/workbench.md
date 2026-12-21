---
title: "The workbench"
description: "Where do I write SPARQL and read the SQL?"
order: 8
outline: [2, 2]
---

# The workbench

<p class="page-q">Where do I write SPARQL and read the SQL?</p>

## A graph in the workbench {#browse}

<figure class="shot">
  <a href="/console/8-1-browse.light.jpg" class="light-only" title="Full size"><img src="/console/8-1-browse.light.webp" alt="A graph in the workbench" width="960" height="542" loading="lazy" decoding="async"></a>
  <a href="/console/8-1-browse.dark.jpg" class="dark-only" title="Full size"><img src="/console/8-1-browse.dark.webp" alt="A graph in the workbench" width="960" height="542" loading="lazy" decoding="async"></a>
</figure>

Text mode lists the graphs on the left; a graph shows its summary, how it was built, ready-made queries, a preview of its triples and its top classes, with lifecycle actions above.

<p class="keys"><span class="keys-k">Keys</span> <kbd>X</kbd></p>

<p class="behind"><span class="behind-k">pgRDF behind it</span> <a href="/console/by-capability#inventory">Named graphs and their lifecycle</a> — <code>pgrdf.graph_inventory</code> · <code>pgrdf.graph_totals</code> · <code>pgrdf.graph_acts</code> · <code>pgrdf.graph_activity</code></p>

<p class="behind"><span class="behind-k">pgRDF behind it</span> <a href="/console/by-capability#materialization">Asserted and inferred triples</a> — <code>pgrdf.graph_inventory</code> · <code>pgrdf.materialize</code></p>

## SPARQL and the SQL it becomes {#sparql}

<figure class="shot">
  <a href="/console/8-2-sparql.light.jpg" class="light-only" title="Full size"><img src="/console/8-2-sparql.light.webp" alt="SPARQL and the SQL it becomes" width="960" height="542" loading="lazy" decoding="async"></a>
  <a href="/console/8-2-sparql.dark.jpg" class="dark-only" title="Full size"><img src="/console/8-2-sparql.dark.webp" alt="SPARQL and the SQL it becomes" width="960" height="542" loading="lazy" decoding="async"></a>
</figure>

Write SPARQL, run it, and read the SQL pgRDF turns it into, side by side. The reference inspector shows a term's links in and out and can open it on the map.

<p class="keys"><span class="keys-k">Keys</span> <kbd>⌘↵</kbd></p>

<p class="behind"><span class="behind-k">pgRDF behind it</span> <a href="/console/by-capability#sparql">SPARQL, translated to SQL</a> — <code>pgrdf.sparql</code> · <code>pgrdf.sparql_sql</code> · <code>pgrdf.sparql_parse</code></p>

---

<p class="pager"><a href="/console/getting-around">← Getting around</a> · <a href="/console/">All of the console</a> · <a href="/console/running">Running it →</a></p>
