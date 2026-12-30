import { getOperationAST, parse } from "graphql";

// GraphiQL can keep the previous operation name while the user edits
// the document. A single operation is unambiguous. Keep the user's explicit
// choice for a document with multiple operations, including invalid choices.
export function normalizeOperationName(params) {
  if (
    typeof params?.query !== "string" ||
    typeof params.operationName !== "string" ||
    !params.operationName
  ) {
    return params;
  }

  let document;
  try {
    document = parse(params.query);
  } catch {
    return params;
  }
  const sole = getOperationAST(document);
  if (!sole || sole.name?.value === params.operationName) return params;
  if (sole.name) return { ...params, operationName: sole.name.value };

  const { operationName: _staleName, ...anonymous } = params;
  return anonymous;
}
