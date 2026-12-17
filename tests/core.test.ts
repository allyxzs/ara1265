import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { analyze, demo, graficoSvg, parseInput } from "../src/core.ts";
import { PAGE } from "../src/pagina.ts";
test("demo teams and overload", () => { const r = demo(); assert.equal(r.summary.teams, 6); assert.deepEqual(r.summary.overloaded, ["Platform", "Data"]); });
test("utilization math", () => { const r = analyze([{ name: "X", members: 2, capacityH: 100, allocatedH: 80, shiftsCovered: 5, shiftsNeeded: 5, onCall: 1 }]); assert.equal(r.items[0].score, 80); assert.equal(r.items[0].status, "ok"); });
test("uncovered shifts flag attention", () => { const r = analyze([{ name: "X", members: 2, capacityH: 100, allocatedH: 80, shiftsCovered: 2, shiftsNeeded: 10, onCall: 1 }]); assert.equal(r.items[0].status, "attention"); });
test("validation", () => { assert.throws(() => analyze([])); assert.throws(() => analyze([{ name: "X", members: 0, capacityH: 1, allocatedH: 0, shiftsCovered: 0, shiftsNeeded: 0, onCall: 0 }])); });
test("parse wrapper", () => { assert.equal(parseInput('{"teams":[{"name":"X","members":1,"capacityH":40,"allocatedH":20,"shiftsCovered":1,"shiftsNeeded":1,"onCall":1}]}').summary.teams, 1); });
test("grafico deterministic", () => { assert.equal(graficoSvg(), graficoSvg()); assert.match(graficoSvg(), /Platform/); });
test("demo deterministic", () => assert.deepEqual(demo(), demo()));
test("i18n dictionaries same keys", () => {
  const m = PAGE.match(/const I18N=(\{.*?\});\nconst KEY/s); assert.ok(m);
  const d = JSON.parse(m[1]); assert.deepEqual(Object.keys(d).sort(), ["en", "es", "pt"]);
  assert.deepEqual(Object.keys(d.en).sort(), Object.keys(d.pt).sort());
  assert.deepEqual(Object.keys(d.en).sort(), Object.keys(d.es).sort());
});
test("selector, localStorage, English default", () => {
  for (const s of ['data-lang="en"', 'data-lang="pt"', 'data-lang="es"', "localStorage", "ara1265-lang", '||"en"']) assert.ok(PAGE.includes(s), s);
});
test("readmes link each other", () => {
  const en = readFileSync(new URL("../README.md", import.meta.url), "utf8");
  const pt = readFileSync(new URL("../README.pt-BR.md", import.meta.url), "utf8");
  const es = readFileSync(new URL("../README.es.md", import.meta.url), "utf8");
  assert.ok(en.includes("README.pt-BR.md") && en.includes("README.es.md"));
  assert.ok(pt.includes("README.md") && pt.includes("README.es.md"));
  assert.ok(es.includes("README.md") && es.includes("README.pt-BR.md"));
});
