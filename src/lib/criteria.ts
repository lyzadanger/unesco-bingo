const CRITERIA_LABELS: Record<string, string> = {
  c1: "(i)",
  c2: "(ii)",
  c3: "(iii)",
  c4: "(iv)",
  c5: "(v)",
  c6: "(vi)",
  n7: "(vii)",
  n8: "(viii)",
  n9: "(ix)",
  n10: "(x)",
};

/** UNESCO API or other sources sometimes emit roman slugs instead of c/n codes. */
const ROMAN_SLUG_LABELS: Record<string, string> = {
  i: "(i)",
  ii: "(ii)",
  iii: "(iii)",
  iv: "(iv)",
  v: "(v)",
  vi: "(vi)",
  vii: "(vii)",
  viii: "(viii)",
  ix: "(ix)",
  x: "(x)",
};

function normalizeCriterionCode(code: string): string {
  return code.trim().toLowerCase();
}

/**
 * Maps UNESCO selection criterion codes (e.g. c2, n7) to traditional
 * Roman-numeral labels for display.
 */
export function getCriterionLabel(code: string): string {
  const key = normalizeCriterionCode(code);
  return CRITERIA_LABELS[key] ?? ROMAN_SLUG_LABELS[key] ?? code;
}

export function getCriterionType(
  code: string,
): "cultural" | "natural" {
  const key = normalizeCriterionCode(code);
  if (key.startsWith("n")) return "natural";
  if (key.startsWith("c")) return "cultural";
  if (ROMAN_SLUG_LABELS[key]) {
    return ["vii", "viii", "ix", "x"].includes(key) ? "natural" : "cultural";
  }
  return "cultural";
}
