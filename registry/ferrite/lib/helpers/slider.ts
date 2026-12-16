export const DEFAULT_MIN = 0;
export const DEFAULT_MAX = 100;

export function toThumbCount(value: unknown, defaultValue: unknown) {
  const source = value ?? defaultValue;
  return Array.isArray(source) ? source.length : 1;
}
