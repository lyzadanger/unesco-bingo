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

  it("normalizes uppercase API codes", () => {
    expect(getCriterionLabel("C3")).toBe("(iii)");
    expect(getCriterionLabel("N10")).toBe("(x)");
  });

  it("accepts roman slugs used by some data sources", () => {
    expect(getCriterionLabel("iii")).toBe("(iii)");
    expect(getCriterionLabel("IV")).toBe("(iv)");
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

  it("classifies roman slugs vii–x as natural", () => {
    expect(getCriterionType("vii")).toBe("natural");
    expect(getCriterionType("x")).toBe("natural");
    expect(getCriterionType("iii")).toBe("cultural");
  });
});
