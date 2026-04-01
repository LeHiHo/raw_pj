import test from "node:test";
import assert from "node:assert/strict";

import { searchLaws } from "@/lib/law-api";

test("searchLaws filters mock laws by topic and status", async () => {
  const result = await searchLaws({
    topic: "chemicals",
    status: "현행",
  });

  assert.equal(result.fromMock, true);
  assert.ok(result.items.length > 0);
  assert.ok(result.items.every((item) => item.topicSlugs.includes("chemicals")));
  assert.ok(result.items.every((item) => item.status === "현행"));
});

test("searchLaws sorts by effective date descending", async () => {
  const result = await searchLaws({
    sort: "effectiveDate",
  });

  const dates = result.items.map((item) => item.effectiveDate ?? "");
  const sorted = [...dates].sort((a, b) => b.localeCompare(a));

  assert.deepEqual(dates, sorted);
});
