import test from "node:test";
import assert from "node:assert/strict";
import { normalizeOperationName } from "../src/operationName.js";

test("keeps an operation name that exists in the edited document", () => {
  const params = { query: "query Inspect { __typename }", operationName: "Inspect" };
  assert.equal(normalizeOperationName(params), params);
});

test("drops a stale name when the edited query is anonymous", () => {
  const result = normalizeOperationName({
    query: "{ __typename }",
    operationName: "InspectServices",
  });
  assert.equal(result.query, "{ __typename }");
  assert.equal(Object.hasOwn(result, "operationName"), false);
});

test("uses the sole current named operation after a rename", () => {
  const result = normalizeOperationName({
    query: "query Renamed { __typename }",
    operationName: "InspectServices",
  });
  assert.equal(result.operationName, "Renamed");
});

test("does not guess among multiple operations when the selection is stale", () => {
  const params = {
    query: "query First { __typename } query Second { serverInfo }",
    operationName: "InspectServices",
  };
  assert.equal(normalizeOperationName(params), params);
});

test("preserves an explicit valid selection among multiple operations", () => {
  const params = {
    query: "query First { __typename } query Second { serverInfo }",
    operationName: "Second",
  };
  assert.equal(normalizeOperationName(params), params);
});

test("leaves invalid documents and missing operation names unchanged", () => {
  const invalid = { query: "query {", operationName: "InspectServices" };
  const unselected = { query: "query First { __typename }", operationName: undefined };
  assert.equal(normalizeOperationName(invalid), invalid);
  assert.equal(normalizeOperationName(unselected), unselected);
});
