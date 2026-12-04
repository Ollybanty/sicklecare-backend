// Builds an UPDATE's SET clause from the allowed fields that were sent.
// Column names only come from the allowed list, and values go in as numbered params.
// A field that wasn't sent is skipped, and null is kept so a field can be cleared.
export function buildSet(allowed, body, firstParam = 1) {
  const fields = allowed.filter((field) => body[field] !== undefined);
  return {
    setClause: fields.map((field, i) => `${field} = $${firstParam + i}`).join(', '),
    values: fields.map((field) => body[field]),
  };
}

// Builds an INSERT's columns and placeholders from the allowed fields that were sent.
// Fields not sent are left out, so the table's DEFAULT fills them in.
export function buildInsert(allowed, body, firstParam = 1) {
  const fields = allowed.filter((field) => body[field] !== undefined);
  return {
    columns: fields.join(', '),
    placeholders: fields.map((_, i) => `$${firstParam + i}`).join(', '),
    values: fields.map((field) => body[field]),
  };
}
