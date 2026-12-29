import test from "node:test";
import assert from "node:assert/strict";
import { filterPeople, samples } from "../app/(lib)/people.ts";
test("combines search, department and stars", () => {
  assert.deepEqual(
    filterPeople(samples, "  AccRA ", "Design", ["ama"]).map((p) => p.id),
    ["ama"],
  );
  assert.equal(
    filterPeople(samples, "designer", "Engineering", null).length,
    0,
  );
  assert.equal(filterPeople(samples, "", "", []).length, 0);
  assert.equal(filterPeople(samples, "", "", null).length, 12);
});

import { filterUrl, readFilters } from "../app/(lib)/filters.ts";
test("filter links round trip and keep unrelated URL state", () => {
  const base = new URL("https://example.com/?ref=sample#directory");
  const filters = { q: "Å & +", team: "Design", list: true, only: true };
  const url = filterUrl(base, filters);
  assert.deepEqual(readFilters(url), filters);
  assert.equal(filterUrl(url, readFilters(base)).href, base.href);
});
