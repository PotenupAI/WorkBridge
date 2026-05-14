import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";

const source = readFileSync(new URL("./data.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2022,
  },
});

const sandbox = { exports: {} };
vm.runInNewContext(outputText, sandbox);

const { workers } = sandbox.exports;
const nationalityCodes = new Set(workers.map((worker) => worker.nationalityCode));

assert.deepEqual([...nationalityCodes].sort(), ["ID", "VN"]);
assert.ok(workers.some((worker) => worker.nationality === "베트남"));
assert.ok(workers.some((worker) => worker.nationality === "인도네시아"));
assert.ok(workers.every((worker) => ["VN", "ID"].includes(worker.nationalityCode)));
