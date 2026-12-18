# Design notes

## Shape of the solution

The entry is one short program with three moves: parse stdin, keep
the first record per `id` in a `Map`, sort the survivors. Anything
more — a class, a helper module, a streaming parser — would add
surface area without changing the result, and the input is a single
JSON array, so it has to be parsed whole anyway.

## Decisions

- **First wins, whole record.** The `Map` stores the record object
  itself, not a copy or a picked subset of fields, so nested data
  survives byte-for-byte through `JSON.stringify`. Later duplicates
  are never merged in; they are simply not stored.
- **Comparator without subtraction.** `(a.id > b.id) - (a.id < b.id)`
  is exact across the whole safe-integer range and self-explaining.
  It costs nothing measurable next to parsing.
- **Sort survivors only.** Deduplication first means the sort sees
  unique ids only, which is both less work and a strictly ordered
  result with no ties to break.
- **Small input guards.** `trim()` before parsing absorbs padding
  whitespace and a leading BOM; empty stdin yields `[]` instead of
  a parse error. One line, no effect on well-formed input.
- **One write.** A single `process.stdout.write` of the stringified
  array. No `console.log`, so no trailing newline or extra bytes.

## Revision history

Version 1 used `a.id - b.id` and parsed stdin directly. It passed
every specified case but crashed on empty or BOM-prefixed stdin, and
the subtraction comparator invited doubt at the safe-integer
extremes. Version 2 (the submitted text) switched to the `>` / `<`
comparator, added the trim/empty guard, and tightened the comments
to keep the program comfortably inside the length limit.

## Cases checked

Duplicates with differing data (first kept whole), negative ids in
numeric order, `9007199254740991` / `9007199254740990` and their
negatives, empty array, nested objects/arrays/`null` preserved,
whitespace padding, BOM prefix, empty stdin, byte-exact stdout, and
200,000 records with 50% duplicates.
