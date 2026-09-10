---
title: Roadmap
description: Where planned pgRDF work is tracked (GitHub milestones and issues), where shipped changes are recorded, and what pgRDF does not support today.
---

# <span class="material-symbols-outlined icon-orange">rocket_launch</span>Roadmap

Planned work on pgRDF is tracked in the open on GitHub:

<div class="icon-bullets">

- <span class="material-symbols-outlined">schedule</span> [**Milestones**](https://github.com/styk-tv/pgRDF/milestones): upcoming releases and the issues assigned to each.
- <span class="material-symbols-outlined">description</span> [**Issues**](https://github.com/styk-tv/pgRDF/issues): bugs, feature requests and proposals. Open one to ask for something you need.
- <span class="material-symbols-outlined">check_circle</span> [**Releases**](https://github.com/styk-tv/pgRDF/releases) and the [**CHANGELOG**](https://github.com/styk-tv/pgRDF/blob/main/CHANGELOG.md): what has shipped. [LATEST.md](https://github.com/styk-tv/pgRDF/blob/main/LATEST.md) names the current release.

</div>

## What pgRDF does not support today

- **SPARQL gaps**: `SERVICE`, `FILTER EXISTS` / `NOT EXISTS`, sequence
  paths (`p1/p2`) and a few other constructs are refused with an error
  that names the construct. `FROM` / `FROM NAMED` are ignored, so use
  `GRAPH` to scope a query. The full list is on
  [SPARQL query](/v0.6/query/#not-supported).
- **RDF-star / RDF 1.2 triple terms**: quoted triples are rejected on
  load and in queries.
- **Reasoning profiles**: `materialize` supports `owl-rl` and `rdfs`.
- **Platforms**: PostgreSQL 18 on Linux (glibc 2.39+) only. See
  [Supported platforms](/v0.6/operations/multi-pg).

If one of these blocks you, say so in an
[issue](https://github.com/styk-tv/pgRDF/issues). Knowing what users
need helps set priorities.
