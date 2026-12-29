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
