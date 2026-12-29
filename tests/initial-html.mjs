// Run against a sample-mode production build, without executing client scripts.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { samples } from "../app/(lib)/people.ts";

const html = readFileSync(".next/server/app/index.html", "utf8");
const cards = html.match(/<article\b[\s\S]*?<\/article>/g) ?? [];
assert.equal(cards.length, samples.length, "Expected all profiles in initial HTML");
for (const [index, person] of samples.entries()) {
  assert.ok(cards[index].includes(person.name), person.name);
  assert.match(cards[index], /<img [^>]*src="data:image\/svg\+xml/);
}
console.log("All 12 profiles and portraits render before JavaScript.");
