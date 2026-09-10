---
title: Internals
description: How pgRDF works inside — storage, query translation, reasoning, validation, packaging, development, testing and release — for people changing its code.
---

# Internals

These pages describe how pgRDF works inside. They are for contributors
and for anyone who wants to know what happens beneath the SQL
functions. **To use pgRDF, start with the [tour](/v0.6/tour) and the
[install guide](/v0.6/operations/install).**

| Page | Scope |
|---|---|
| [Architecture](/v0.6/internals/architecture) | The modules, how a call flows through them, and the invariants they share. |
| [Storage](/v0.6/internals/storage) | Term dictionary, partitioned quad table and indexes, the shared term cache, loaders, graph lifecycle, custody and digests. |
| [Query](/v0.6/internals/query) | SPARQL → algebra → SQL translation, property paths, UPDATE, CONSTRUCT and DESCRIBE, the plan cache. |
| [Inference](/v0.6/internals/inference) | OWL 2 RL and RDFS materialisation. |
| [Validation](/v0.6/internals/validation) | The SHACL engines, strict mode and the conformance gates. |
| [Packaging](/v0.6/internals/packaging) | Installed files, control-file settings, upgrades and deployment notes. |
| [Development](/v0.6/internals/development) | Toolchain, the local build loops and adding a SQL function. |
| [Testing](/v0.6/internals/testing) | Test layers, conformance harnesses and CI gates. |
| [Release](/v0.6/internals/release) | The tag-driven release pipeline and the channels that carry a release. |
| [Recipes](/v0.6/internals/recipes) | `pg_prewarm` and `pg_stat_statements` alongside pgRDF. |

## The code is the reference

Where one of these pages and the running code disagree, the code wins.
The supported SQL surface can be read from the engine itself:

```sql
SELECT name, identity_args, note
  FROM pgrdf.surface()
 WHERE class = 'stable'
 ORDER BY name;
```

Only functions in the `stable` class are supported API; `internal`,
`spike` and `deprecated` entries are listed so nothing exported goes
unaccounted for. The user-facing list is the
[function reference](/v0.6/reference/functions).

The source lives at
[github.com/styk-tv/pgRDF](https://github.com/styk-tv/pgRDF); changes
between releases are recorded in
[`CHANGELOG.md`](https://github.com/styk-tv/pgRDF/blob/main/CHANGELOG.md),
and the current release is named in
[`LATEST.md`](https://github.com/styk-tv/pgRDF/blob/main/LATEST.md).
