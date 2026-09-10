---
title: Operations
description: Running pgRDF — install, supported platforms, errors and diagnostics, instance counters, caches, and composing SPARQL with ordinary SQL.
---

# <span class="material-symbols-outlined">build</span>Operations

pgRDF runs inside PostgreSQL 18, so you operate it with the tools you
already use for PostgreSQL: roles and grants, backups, `EXPLAIN`,
`pg_stat_statements`. This section covers what is specific to pgRDF.

## In this section

<div class="icon-bullets">

- <span class="material-symbols-outlined">build</span> [**Install**](/v0.6/operations/install): Docker in two minutes, your own image, an existing server, the signed OCI bundle.
- <span class="material-symbols-outlined">settings</span> [**Supported platforms**](/v0.6/operations/multi-pg): PostgreSQL 18 on Linux x86-64 and arm64 with glibc 2.39 or newer.
- <span class="material-symbols-outlined">fact_check</span> [**Errors and diagnostics**](/v0.6/operations/errors): SQLSTATE codes, completeness checks, settings, version and capability checks.
- <span class="material-symbols-outlined">query_stats</span> [**Counters and health**](/v0.6/operations/stats): `pgrdf.stats()` for dashboards, `last_call_stats()` for a single query.
- <span class="material-symbols-outlined">layers_clear</span> [**Cache control**](/v0.6/operations/cache-control): the two caches, and the one time you need to reset one.
- <span class="material-symbols-outlined">bolt</span> [**Plan cache**](/v0.6/operations/plan-cache): how repeated SPARQL queries skip translation.
- <span class="material-symbols-outlined">hub</span> [**Composing with SQL**](/v0.6/operations/sql-composition): join, materialise and wrap SPARQL results in views.

</div>

## Checklist for a new server

1. PostgreSQL 18 on a [supported platform](/v0.6/operations/multi-pg).
2. `shared_preload_libraries = 'pgrdf'` in `postgresql.conf`, then a
   **restart**.
3. `CREATE EXTENSION pgrdf;` as a superuser, then
   [grant an application role](/v0.6/operations/install#using-pgrdf-from-an-application-role).
4. Confirm what is running:

```sql
SELECT pgrdf.version(), pgrdf.build_id(),
       (SELECT extversion FROM pg_extension WHERE extname = 'pgrdf') AS extversion,
       pgrdf.stats() -> 'shmem_ready' AS shmem_ready;
```

```
 version | build_id | extversion | shmem_ready
---------+----------+------------+-------------
 0.6.34  | v0.6.34  | 0.6.34     | true
```

The three version values should agree. `shmem_ready` is `true` when the
preload is in effect. Then take the [ten-minute tour](/v0.6/tour).
