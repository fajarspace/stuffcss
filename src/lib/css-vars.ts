import type { CSSProperties } from "react";

/** Inline custom properties: vars({ i: 2 }) -> { "--i": 2 }. */
export const vars = (values: Record<string, string | number>) =>
  Object.fromEntries(Object.entries(values).map(([name, value]) => [`--${name}`, value])) as CSSProperties;
