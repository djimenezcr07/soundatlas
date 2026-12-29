import { test } from "node:test";
import assert from "node:assert/strict";
import {
  byYear,
  filterAlbums,
  normalize,
  toggle,
  unique,
} from "../src/model.ts";
const sample = [
  { id: 1, title: "A", date: "2020-01-01", type: "single" },
  { id: 2, title: "B", date: "2019-01-02", type: "album" },
  { id: 3, title: "C", date: "2020-05-06", type: "album" },
];
test("Filter and sort without changing the source order", () => {
  assert.deepEqual(filterAlbums(sample, "album", "2020", "new"), [sample[2]]);
  assert.deepEqual(
    filterAlbums(sample, "", "", "old").map((a) => a.id),
    [2, 1, 3],
  );
  assert.deepEqual(
    filterAlbums(sample, "", "", "new").map((a) => a.id),
    [3, 1, 2],
  );
  assert.deepEqual(
    sample.map((a) => a.id),
    [1, 2, 3],
  );
});
test("Count unique release IDs by year and skip missing dates", () => {
  assert.deepEqual(
    byYear(unique([...sample, sample[0], { id: 4, date: "" }])),
    [
      ["2019", 1],
      ["2020", 2],
    ],
  );
});
test("Toggle favorites by ID", () => {
  assert.deepEqual(toggle(toggle([], sample[0]), { ...sample[0] }), []);
});
test("Match accent and case variants", () => {
  assert.equal(normalize(" ROSALÍA "), normalize("Rosalia"));
});
