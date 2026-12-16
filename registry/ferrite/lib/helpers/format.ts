const JSON_INDENT = 2;

export function prettify(value: unknown) {
  if (value === undefined) return '';

  try {
    return JSON.stringify(value, null, JSON_INDENT) ?? '';
  } catch {
    return String(value);
  }
}

export function toText(value: unknown) {
  return value === undefined || value === null ? '' : String(value);
}
