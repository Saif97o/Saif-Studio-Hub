import test from "node:test";
import assert from "node:assert/strict";
import { eligible, refresh } from "./sync.mjs";
import { validate, merge } from "../src/catalog.js";
import data from "../data/projects.json" with { type: "json" };
import found from "../data/discovered.json" with { type: "json" };
const first = data.projects[0];
test("manual priority and deduplication", () => {
  const list = merge(data, [...found, ...found]);
  assert.equal(list.filter((p) => p.repo === first.repo).length, 1);
  assert.equal(list.find((p) => p.repo === first.repo).nameAr, first.nameAr);
  assert.throws(() => validate({ projects: [first, first], removed: [] }));
});
test("deletions survive discovery", () =>
  assert.ok(
    !merge({ ...data, removed: [first.id] }, found).some(
      (p) => p.id === first.id,
    ),
  ));
test("reject scripts and private or experimental entries", () => {
  assert.throws(() =>
    validate({
      projects: [{ ...first, url: "javascript:alert(1)" }],
      removed: [],
    }),
  );
  const repo = {
    name: "new",
    owner: { login: "Saif97o" },
    topics: ["studio-ready"],
    visibility: "public",
    size: 1,
    has_pages: true,
  };
  assert.ok(eligible(repo));
  for (const flag of [
    { private: true },
    { archived: true },
    { name: "demo" },
    { fork: true },
  ])
    assert.ok(!eligible({ ...repo, ...flag }));
});
test("discovery, metadata changes and network failure", async (t) => {
  const r = {
    name: "example",
    full_name: "Saif97o/example",
    html_url: "https://github.com/Saif97o/example",
    owner: { login: "Saif97o" },
    description: "Description",
    topics: ["studio-ready"],
    visibility: "public",
    size: 1,
    has_pages: true,
  };
  const fn = t.mock.method(globalThis, "fetch", async (url) =>
    url.includes("github.io")
      ? new Response("<title>App</title>", {
          headers: { "content-type": "text/html" },
        })
      : Response.json(
          url.includes("users/")
            ? [r, r]
            : url.includes("languages")
              ? { HTML: 1 }
              : [{ commit: { committer: { date: "2026-01-01" } } }],
        ),
  );
  const saved = await refresh(data, []);
  assert.equal(saved.length, 1);
  r.description = "Changed";
  assert.equal((await refresh(data, saved))[0].descriptionEn, "Changed");
  fn.mock.mockImplementation(async () => {
    throw Error("offline");
  });
  await assert.rejects(refresh(data, saved));
  assert.equal(saved[0].descriptionEn, "Description");
});
