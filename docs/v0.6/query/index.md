# <span class="material-symbols-outlined icon-blue">search</span>Querying with SPARQL

`pgrdf.sparql(query)` runs a SPARQL 1.1 query against the graphs in
your database and returns one JSONB row per solution, in a column
named `sparql`.

```sql
SELECT * FROM pgrdf.sparql($$
  PREFIX foaf: <http://xmlns.com/foaf/0.1/>
  PREFIX ex:   <http://example.org/>
  SELECT ?name ?age
  WHERE { ?p foaf:name ?name ; ex:age ?age
          FILTER(?age >= 30) }
  ORDER BY ?name
$$);
--  {"age": "34", "name": "Alice"}
--  {"age": "41", "name": "Bob"}
```

The same function runs [SPARQL UPDATE](/v0.6/query/update) inside your
transaction. `CONSTRUCT` and `DESCRIBE` have their own functions,
[`pgrdf.construct()` and `pgrdf.describe()`](/v0.6/query/construct).

## Sample data {#sample-data}

The examples in this section use this small graph. Create it once:

```sql
SELECT pgrdf.add_graph('http://example.org/people');
SELECT pgrdf.parse_turtle($$
@prefix ex:   <http://example.org/> .
@prefix foaf: <http://xmlns.com/foaf/0.1/> .
ex:alice a foaf:Person ; foaf:name "Alice" ; ex:age 34 ;
         foaf:mbox <mailto:alice@example.org> ;
         foaf:knows ex:bob , ex:carol .
ex:bob   a foaf:Person ; foaf:name "Bob" ; ex:age 41 ;
         foaf:knows ex:carol .
ex:carol a foaf:Person ; foaf:name "Carol" ; ex:age 29 ;
         foaf:mbox <mailto:carol@example.org> .
$$, pgrdf.graph_id('http://example.org/people'));
--  parse_turtle
-- --------------
--            14
```

The outputs shown assume this is the only data in the database. Pages
that need more data create it in its own graph and say how to remove
it.

## Reading the results

- Each variable becomes a key. A variable with no value is `null`.
- **Every value is a string**, numbers included (`"age": "34"`). IRIs
  come through as their plain text.
- An [`ASK`](/v0.6/query/ask) query returns one row, `{"_ask": "true"}`
  or `{"_ask": "false"}`.
- An [UPDATE](/v0.6/query/update) returns one `{"_update": {…}}`
  summary row.
- A query without a [`GRAPH`](/v0.6/query/graph-clause) clause matches
  across **all** graphs.

Because results are rows, the SQL around the call can pick them apart,
cast them and join them to your tables:

```sql
SELECT sparql->>'name'             AS name,
       (sparql->>'age')::int + 1  AS next_year
  FROM pgrdf.sparql($$
    PREFIX foaf: <http://xmlns.com/foaf/0.1/>
    PREFIX ex:   <http://example.org/>
    SELECT ?name ?age WHERE { ?p foaf:name ?name ; ex:age ?age }
    ORDER BY ?name
  $$);
--  name  | next_year
-- -------+-----------
--  Alice |        35
--  Bob   |        42
--  Carol |        30
```

## Reading data

<div class="icon-bullets">

- <span class="material-symbols-outlined">search</span> [**BGP joins**](/v0.6/query/bgp-joins): triple patterns that share variables.
- <span class="material-symbols-outlined">search</span> [**FILTER**](/v0.6/query/filter): comparisons, tests and string functions.
- <span class="material-symbols-outlined">hub</span> [**OPTIONAL**](/v0.6/query/optional): keep a solution when part of the pattern is missing.
- <span class="material-symbols-outlined">hub</span> [**UNION**](/v0.6/query/union): alternative patterns.
- <span class="material-symbols-outlined">hub</span> [**MINUS**](/v0.6/query/minus): remove solutions that match a pattern.
- <span class="material-symbols-outlined">query_stats</span> [**Aggregates**](/v0.6/query/aggregates): `COUNT`, `SUM`, `AVG`, `MIN`, `MAX`, `GROUP_CONCAT`, `SAMPLE` with `GROUP BY`.
- <span class="material-symbols-outlined">query_stats</span> [**HAVING**](/v0.6/query/having): filter groups.
- <span class="material-symbols-outlined">search</span> [**BIND and VALUES**](/v0.6/query/bind): computed values and inline lists of values.
- <span class="material-symbols-outlined">search</span> [**Solution modifiers**](/v0.6/query/modifiers): `DISTINCT`, `ORDER BY`, `LIMIT`, `OFFSET`, subqueries.
- <span class="material-symbols-outlined">search</span> [**ASK**](/v0.6/query/ask): yes-or-no queries.
- <span class="material-symbols-outlined">account_tree</span> [**GRAPH**](/v0.6/query/graph-clause): query one named graph, or find which graphs match.
- <span class="material-symbols-outlined">hub</span> [**Property paths**](/v0.6/query/property-paths): `^`, `+`, `*`, `?` and `|`.

</div>

## Changing data and building triples

<div class="icon-bullets">

- <span class="material-symbols-outlined">code</span> [**SPARQL UPDATE**](/v0.6/query/update): `INSERT DATA`, `DELETE DATA`, `INSERT … WHERE`, `DELETE … WHERE`, `DELETE … INSERT … WHERE`, `WITH`, and `CREATE` / `CLEAR` / `DROP GRAPH`.
- <span class="material-symbols-outlined">code</span> [**CONSTRUCT and DESCRIBE**](/v0.6/query/construct): triples as rows, from a template or about a resource.

</div>

## When something goes wrong

<div class="icon-bullets">

- <span class="material-symbols-outlined">info</span> [**Inspect a query**](/v0.6/query/sparql-parse): see how a query was parsed, and the SQL it runs.
- <span class="material-symbols-outlined">info</span> [**Errors and refusals**](/v0.6/query/error-contract): the SQLSTATE codes a query can raise.

</div>

## Not supported {#not-supported}

pgRDF refuses these with an error that names the construct, so a query
never silently returns a wrong answer because of them. What the codes
mean: [Errors and refusals](/v0.6/query/error-contract).

| Construct | Refused with | Instead |
|---|---|---|
| `SERVICE` (federated query) | `0A000` | Fetch the remote data with your own client, load it into a graph, then query it. |
| `FILTER EXISTS`, `FILTER NOT EXISTS` | `0A000` | [`MINUS { … }`](/v0.6/query/minus), or `OPTIONAL { … }` with `FILTER(!BOUND(?v))`. |
| `LANGMATCHES` | `0A000` | `LANG(?x) = "fr"`, or `STRSTARTS(LANG(?x), "fr")` to include tags like `fr-CA`. |
| `COALESCE`, `SUBSTR` and other functions not listed under [FILTER](/v0.6/query/filter#supported-operators-and-functions) or [BIND](/v0.6/query/bind#what-bind-can-compute) | `0A000` in `FILTER`, `XX000` in `BIND` | Do it in SQL on the result rows: `coalesce()`, `left()`, `substring()`, casts. |
| Blank nodes in a query pattern (`_:b`, `[]`) | `XX000` | Use a variable. |
| Sequence paths `?s p1/p2 ?o` | `XX000` | Two patterns: `?s p1 ?mid . ?mid p2 ?o`. |
| Negated property sets `!(p)`; nested paths such as `(p1/p2)+` | `XX000` | `?s ?p ?o FILTER(?p != …)`; separate patterns. |
| `UNION` inside `OPTIONAL` | `XX000` | [One `OPTIONAL` per alternative](/v0.6/query/optional#union-inside-optional), combined in SQL. |
| `UNION` or `FILTER` inside `MINUS` | `0A000` | One `MINUS` block per alternative. |
| `BIND` inside a `UNION` branch | `0A000` | Compute the value in SQL on the result rows. |
| `VALUES` binding the variable of `GRAPH ?g` | `XX000` | [List the graphs](/v0.6/query/graph-clause#choosing-graphs-by-list) as `GRAPH <iri>` blocks joined with `UNION`, or filter the rows in SQL. |
| `FILTER` on the variable of `GRAPH ?g` | `0A000` | As above. |
| `ORDER BY` an expression together with `DISTINCT` | `XX000` | [`BIND` the sort key](/v0.6/query/modifiers#distinct-with-an-expression-sort-key), then `ORDER BY` the variable. |
| `LOAD <url>` | `0A000` | [`pgrdf.load_turtle()`](/v0.6/storage/load-turtle) or [`pgrdf.parse_turtle()`](/v0.6/storage/parse-turtle). |
| RDF-star quoted triples (`<< … >>`) | `XX000` | Not available. |

::: warning FROM and FROM NAMED are ignored
`FROM <iri>` and `FROM NAMED <iri>` are accepted but currently have no
effect: the query still runs over **all** graphs. To choose graphs,
use [`GRAPH <iri> { … }`](/v0.6/query/graph-clause).
:::

One more thing works differently without raising an error: a `VALUES`
variable that no triple pattern uses comes back `null` for values that
don't already occur in the database (see
[VALUES](/v0.6/query/bind#values)).

## Learn more

<div class="icon-bullets">

- <span class="material-symbols-outlined">school</span> The W3C [SPARQL 1.1 Query Language](https://www.w3.org/TR/sparql11-query/) and [SPARQL 1.1 Update](https://www.w3.org/TR/sparql11-update/) specifications.
- <span class="material-symbols-outlined">school</span> Bob DuCharme's [*Learning SPARQL*](https://www.learningsparql.com/), a practical introduction.
- <span class="material-symbols-outlined">rocket_launch</span> The [ten-minute tour](/v0.6/tour): querying alongside loading, reasoning and validation.

</div>

[**Next: BGP joins →**](/v0.6/query/bgp-joins)
