import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { findRows } from "../src/catalog/search.ts";
import { parseCatalog } from "../src/catalog/load.ts";
import { demoFor, demoStep, manualResult } from "../src/demo.ts";

const rows = parseCatalog(readFileSync(new URL("../data/perechen.csv", import.meta.url), "utf8"));

test("all 29 unique rows remain searchable by their codes", () => {
  assert.equal(new Set(rows.map(row => row.id)).size, 29);
  for (const row of rows) {
    const code = row.tnved.split(/ <\d+>| (?=\d{4}(?: |$))/)[0].trim();
    assert.ok(findRows(rows, code).some(match => match.id === row.id), row.id);
  }
  assert.deepEqual(findRows(rows, "3200000000"), []);
});

test("normalizes code spacing and keeps ambiguous OKPD matches", () => {
  assert.deepEqual(findRows(rows, "3406000000").map(row => row.id), ["декор-01"]);
  assert.deepEqual(findRows(rows, "23.41.1").map(row => row.id), ["посуда-05", "декор-08"]);
  assert.ok(findRows(rows, "щетка").some(row => row.id === "уборка-02"));
  assert.ok(findRows(rows, "кружка").some(row => row.id === "посуда-05"));
  assert.deepEqual(findRows(rows, "блокнот"), []);
});

test("tea light exemption depends on both the cup and the wax confirmation", () => {
  assert.equal(demoFor("Чайная свеча")?.id, "tea");
  assert.equal(demoStep("tea", []).kind, "question");
  assert.equal(demoStep("tea", ["yes"]).kind, "question");
  assert.equal(demoStep("tea", ["yes", "yes"]).status, "exempt");
  assert.equal(demoStep("tea", ["yes", "unknown"]).status, "manual");
  assert.equal(demoStep("tea", ["unknown", "yes"]).status, "manual");
});

test("ceramic mug needs confirmation and planter remains inconclusive", () => {
  assert.equal(demoFor("керамическая кружка")?.id, "mug");
  assert.equal(demoFor("гипсовое кашпо")?.id, "planter");
  assert.equal(demoFor("пластиковая кружка"), undefined);
  assert.equal(demoStep("mug", ["yes"]).status, "required");
  assert.equal(demoStep("mug", ["no"]).status, "manual");
  assert.equal(demoStep("planter", ["yes"]).status, "manual");
});

test("flagged catalog rows explain the required source check", () => {
  const row = rows.find(row => row.id === "уборка-03");
  assert.ok(row);
  assert.equal(manualResult(row).status, "manual");
  assert.match(manualResult(row).explanation, /примечания 7/);
});
