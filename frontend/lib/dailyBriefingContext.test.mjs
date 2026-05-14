import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";

const source = readFileSync(new URL("./dailyBriefingContext.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2022,
  },
});

const sandbox = { exports: {} };
vm.runInNewContext(outputText, sandbox);

const { resolveDailyBriefingCompanyId } = sandbox.exports;

assert.equal(
  resolveDailyBriefingCompanyId({
    fallbackCompanyId: "company_001",
    initialCompanyId: "",
    operatorCompanyId: "company_001",
  }),
  "company_001",
);
assert.equal(
  resolveDailyBriefingCompanyId({
    fallbackCompanyId: "company_001",
    initialCompanyId: "",
    operatorCompanyId: "",
  }),
  "company_001",
);
assert.equal(
  resolveDailyBriefingCompanyId({
    fallbackCompanyId: "company_001",
    initialCompanyId: "company_override",
    operatorCompanyId: "company_001",
  }),
  "company_override",
);
assert.notEqual(
  resolveDailyBriefingCompanyId({
    fallbackCompanyId: "company_001",
    initialCompanyId: "",
    operatorCompanyId: "company_001",
  }),
  "550e8400-e29b-41d4-a716-446655440001",
);
