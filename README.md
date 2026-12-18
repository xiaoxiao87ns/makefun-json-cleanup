# JSON Cleanup Sprint: One Program, Perfect Output

[![make.fun · u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88](https://make.fun/badge/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88.svg)](https://make.fun/bounty/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88?utm_source=github&utm_medium=readme&utm_campaign=u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88)
[![make.fun rank](https://make.fun/badge/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88/xiaoxiao87ns/makefun-json-cleanup/rank.svg)](https://make.fun/bounty/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88)
[![make.fun reward](https://make.fun/badge/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88/xiaoxiao87ns/makefun-json-cleanup/reward.svg)](https://make.fun/bounty/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88)

One small JavaScript program that cleans a JSON array of records:
the first record for each `id` wins, later duplicates are dropped
whole, and the survivors come out sorted by numeric `id`.

## Behavior

- Input: a JSON array of objects on stdin.
- For each `id`, only the **first** record in input order survives,
  with all of its fields intact — nested objects, arrays, `null`s,
  booleans, everything. A later record with the same `id` is dropped
  entirely, even if its data differs; no fields are merged.
- Survivors are sorted by `id` ascending, numerically — so `-100`
  comes before `-3`, which comes before `0`, which comes before
  `10` (string ordering would get this wrong).
- An empty array in gives an empty array out (`[]`).
- Output: exactly the resulting JSON array on stdout. Nothing else —
  no logging, no banners, no trailing noise.

Example:

```text
in:  [{"id":2,"name":"b"},{"id":1,"name":"a"},{"id":2,"name":"dup"}]
out: [{"id":1,"name":"a"},{"id":2,"name":"b"}]
```

## How it works

The whole program is the text that `main.ts` writes to
`output/entry.txt`. It is deliberately the simplest shape that is
also the efficient one:

1. **Read stdin once**, accumulate the chunks, and `JSON.parse` the
   result. A `trim()` first also strips a leading byte-order mark,
   and empty input is treated as no records.
2. **One pass indexed by id.** A `Map` keyed by `id` remembers which
   ids have been seen. The first record for an id is stored as-is;
   any later record with that id is skipped. That is O(n) total —
   no rescanning the array per record, so nothing quadratic creeps
   in on large inputs.
3. **Sort only the survivors.** Duplicates never enter the sort, so
   the O(m log m) sort runs on the m unique records, not the raw
   input.
4. **Write `JSON.stringify` of the result** and nothing more.

### Exact ordering for large ids

The comparator is `(a.id > b.id) - (a.id < b.id)` rather than the
usual `a.id - b.id`. Comparison with `>` and `<` is exact for every
safe-integer id, including the extremes `9007199254740991` and
`-9007199254740991` and their immediate neighbors, and it reads as
what it means: negative, zero, or positive. No subtraction means no
question about magnitude, rounding, or sign at the edges.

### Output discipline

Standard library only — in fact, no imports at all in the entry
program; just `process.stdin`, `JSON`, `Map`, and
`process.stdout.write`. The single write is the result array, so
stdout is machine-readable JSON from the first byte to the last.

## Repository layout

- `main.ts` — the generator the bounty gate runs. It writes the
  entry program to `entry.txt` under `MAKEFUN_OUTPUT_DIR` (falling
  back to `./output` in the working directory), creating the
  directory if needed.
- `docs/notes.md` — short design notes and the cases checked.
- `.makefun/owner.json` — bounty ownership record.
- `LICENSE` — MIT.

## Checked cases

First-wins duplicates with differing data, negative ids, adjacent
large safe-integer ids at both extremes, empty array, nested fields
preserved untouched, whitespace-padded and BOM-prefixed input, empty
stdin, and a 200,000-record input with half duplicates (100,000
survivors, strictly sorted, well under a second).
