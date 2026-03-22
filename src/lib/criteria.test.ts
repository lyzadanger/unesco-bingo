import { describe, expect, it } from "vitest";
import { getCriterionLabel, getCriterionType } from "./criteria";

describe("getCriterionLabel", () => {
  it("maps cultural codes to Roman numerals in parentheses", () => {
    expect(getCriterionLabel("c1")).toBe("(i)");
    expect(getCriterionLabel("c6")).toBe("(vi)");
  });

  it("maps natural codes to Roman numerals in parentheses", () => {
    expect(getCriterionLabel("n7")).toBe("(vii)");
    expect(getCriterionLabel("n10")).toBe("(x)");
  });

  it("returns the raw code when unknown", () => {
    expect(getCriterionLabel("c99")).toBe("c99");
  });
});

describe("getCriterionType", () => {
  it("classifies natural criteria", () => {
    expect(getCriterionType("n7")).toBe("natural");
    expect(getCriterionType("n10")).toBe("natural");
  });

  it("classifies cultural criteria", () => {
    expect(getCriterionType("c1")).toBe("cultural");
    expect(getCriterionType("c6")).toBe("cultural");
  });

  it("treats unknown codes as cultural for styling", () => {
    expect(getCriterionType("x1")).toBe("cultural");
  });
});
