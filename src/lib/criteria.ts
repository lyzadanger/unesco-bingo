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

/**
 * Maps UNESCO selection criterion codes (e.g. c2, n7) to traditional
 * Roman-numeral labels for display.
 */
export function getCriterionLabel(code: string): string {
  return CRITERIA_LABELS[code] ?? code;
}

export function getCriterionType(
  code: string,
): "cultural" | "natural" {
  if (code.startsWith("n")) return "natural";
  return "cultural";
}
