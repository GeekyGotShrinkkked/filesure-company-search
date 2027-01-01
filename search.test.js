import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parse, createSearch } from "./src/search.js";
const rows = parse(readFileSync("public/companies.csv", "utf8"));
const search = createSearch(rows);
test("all records have a unique searchable CIN", () => {
  assert.equal(search(" ").length, 600);
  for (const r of rows) assert.deepEqual(search(r.cin.toLowerCase()), [r]);
  assert.deepEqual(search("U63241 UP2023PTC100000"), [rows[0]]);
  assert.deepEqual(search("100000"), [rows[0]]);
});
test("each current and former name returns its registered record", () => {
  for (const r of rows)
    for (const name of [r.name, r.old_name].filter(Boolean))
      assert.ok(search(name).some((hit) => hit.cin === r.cin));
});
test("identical names keep separate CINs", () => {
  const hits = search("Manthan Logistics Pvt. Ltd.").filter(
    (r) => r.rank === 0,
  );
  assert.equal(hits.length, 5);
  assert.equal(hits.filter((r) => r.state === "Telangana").length, 2);
});
test("current name precedes both former names", () => {
  const hits = search("Lotusfield Healthcare Pvt Ltd");
  assert.deepEqual(
    hits.map((r) => r.rank),
    [0, 1, 1],
  );
  assert.equal(
    search("Everline Foods")[0].name,
    "Quillon Agro India Private Limited",
  );
});
test("typos and unrelated inputs", () => {
  for (const q of [
    "Manthn Logistics",
    "Bluepek Infra",
    "Chandka Textiles",
    "Kaveriya Tradng",
  ])
    assert.ok(search(q)[0]?.approximate);
  for (const q of ["xyzabc12345", "qwertyasdf", "???", "U63241UP2023PTC100001"])
    assert.deepEqual(search(q), []);
});
