---
title: "Agents"
description: "Who uses my database through MCP?"
order: 6
outline: [2, 2]
---

# Agents

<p class="page-q">Who uses my database through MCP?</p>

::: info WHAT pgRDF DOES UNDERNEATH
The panel reads the console's own agent registry, built from the `clientInfo` each MCP request carries.
:::

## The MCP panel {#mcp-panel}

<figure class="shot">
  <img class="light-only" src="/console/6-1-mcp-panel.light.jpg" alt="The MCP panel" width="1152" height="650" loading="lazy" decoding="async">
  <img class="dark-only"  src="/console/6-1-mcp-panel.dark.jpg"  alt="The MCP panel" width="1152" height="650" loading="lazy" decoding="async">
</figure>

The console serves pgRDF's tools to agents over MCP. The panel switches /mcp on and off while the console runs, gives the line to register it, and lists the agents that connect: client name and version, protocol, first and last seen, and calls per tool.

---

<p class="pager">[← Compare](/console/compare) · [All of the console](/console/) · [Getting around →](/console/getting-around)</p>
