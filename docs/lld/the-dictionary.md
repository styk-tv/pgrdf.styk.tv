---
title: "The dictionary"
description: "Each RDF term is stored once, with a bigint id. The uniqueness key hashes the term — and the reason it does is a 3,312-byte literal that destroyed an 8.2-billion-triple load."
order: 2
outline: [2, 2]
---

# The dictionary

<p class="page-q">Why does interning need its own design?</p>

Storing each term once is an obvious idea. Doing it at scale, inside a btree, is where it stops being obvious.

```sql
CREATE TABLE _pgrdf_dictionary (
    id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    term_type       SMALLINT NOT NULL,   -- 1: URI, 2: BlankNode, 3: Literal
    lexical_value   TEXT     NOT NULL,
    datatype_iri_id BIGINT,
    language_tag    TEXT,
    lexical_md5     BYTEA GENERATED ALWAYS AS (decode(md5(lexical_value), 'hex')) STORED,
    CONSTRAINT unique_term UNIQUE (term_type, lexical_md5, datatype_iri_id, language_tag)
);
```

Read the constraint. The uniqueness key does **not** contain `lexical_value`. It contains a hash of it.

## The 3,312-byte literal {#btree}

PostgreSQL's btree index has a maximum key size of **2,704 bytes**. An RDF literal has no such limit.

Before the hash was introduced, `unique_term` keyed on the raw `lexical_value`, which works on every example anyone writes by hand and on most real data. Then a load hit a literal that did not fit.

<p class="lede">At Wikidata scale, a measured 3,312-byte literal aborted the entire 8.2-billion-triple full-truthy load — at the final index rebuild, which is to say after all the work.</p>

The fix is the generated column above. `lexical_md5` is `decode(md5(lexical_value), 'hex')`: 16 bytes, fixed width, whatever the term's length. PostgreSQL computes it, so the loader's insert paths were unchanged — they list explicit columns and never mention it.

Three properties made md5 the right choice here, and none of them is cryptographic strength:

- **128-bit**, so the collision probability stays around 10⁻²⁰ even at billion-term scale
- **built in**, so no extension dependency joins the critical path
- **16 bytes as `bytea`**, which is what the btree needed in the first place

<p class="behind"><span class="behind-k">from the source</span> There is a regression test named for this — <code>parse_turtle_long_literal_over_btree_limit</code> loads a 3,000-byte literal and asserts it reaches the dictionary. A bug that cost a multi-billion-triple load is worth a permanent test. <span class="tag shipped">shipped</span></p>

## Two indexes, for two different jobs {#indexes}

The primary key gives you *id → term*, which is what a query result needs on the way out.

Getting *term → id* on the way in is a different access pattern, and it gets its own index:

```sql
CREATE INDEX _pgrdf_dict_val_idx ON _pgrdf_dictionary USING HASH (lexical_value);
```

A `HASH` index, not a btree, because ingestion only ever asks for exact equality — never a range, never a prefix, never an ordering. For that one question a hash index is meaningfully faster, and the btree's extra capabilities are capabilities nobody on this path uses.

It is a small decision that illustrates a general one: the index follows the question, and the question on the write path is not the question on the read path.

## A datatype is a term {#datatype}

`datatype_iri_id` is a `BIGINT` referring to another dictionary row — the datatype IRI, interned as a URI term in its own right.

That has an ordering consequence the loader has to honour: **the datatype IRI must be interned before any literal that points at it.** The single-backend loader does this by interning all URIs first, including every literal's datatype IRI, and only then the literals with their datatype ids already known.

It is also one of the places where the [staged loader](/lld/the-staged-loader) had to reproduce an ordering rather than inherit it, because set-based SQL has no "first, then" — it rebuilds the same ordering by construction, folding the datatype IRIs into the URI dictionary so that resolving a literal's datatype is a join against ids already assigned.

## A term that cannot be stored {#nul}

`U+0000` is a legal character in an RDF literal. PostgreSQL's `text` type cannot hold it.

pgRDF does not store it mangled, does not strip it, and does not store the row and hope. Every path that writes the dictionary checks first, and a load carrying such a term **refuses as a whole** — [`22P05`](/mechanics/who-acts#table), nothing stored.

The reasoning is the one that runs through this whole design: a NUL stored raw would break every later read of that graph — the JSON result of a query, an export line, a dump. Refusing at the door costs you one load. Accepting it costs you a graph that fails in a different place every time somebody touches it.

<p class="go"><a href="/lld/three-caches">How interning stays fast: three caches deep →</a></p>

---

<p class="pager"><a href="/lld/two-tables">← Two tables</a> · <a href="/lld/">How it is built</a> · <a href="/lld/three-caches">Three caches deep →</a></p>
