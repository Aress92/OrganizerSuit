import { describe, it, expect } from "vitest";
import { cn, formatCurrency, formatDate, formatDateFull, formatMonth } from "./utils";

describe("cn (className utility)", () => {
  it("merges class names correctly", () => {
    expect(cn("px-2", "py-1")).toBe("px-2 py-1");
  });

  it("handles conditional classes", () => {
    const isHidden = false;
    const isVisible = true;
    expect(cn("base", isHidden && "hidden", isVisible && "visible")).toBe("base visible");
  });

  it("merges tailwind classes correctly", () => {
    expect(cn("px-2 py-1", "px-4")).toBe("py-1 px-4");
  });

  it("handles undefined and null values", () => {
    expect(cn("base", undefined, null, "end")).toBe("base end");
  });
});

describe("formatCurrency", () => {
  it("formats positive amounts correctly", () => {
    const result = formatCurrency(1234.56);
    expect(result).toContain("1");
    expect(result).toContain("234");
    expect(result).toContain("56");
    expect(result).toContain("zł");
  });

  it("formats zero correctly", () => {
    const result = formatCurrency(0);
    expect(result).toContain("0");
    expect(result).toContain("zł");
  });

  it("formats negative amounts correctly", () => {
    const result = formatCurrency(-500);
    expect(result).toContain("500");
    expect(result).toContain("zł");
  });
});

describe("formatDate", () => {
  it("formats date string correctly", () => {
    const result = formatDate("2025-01-15");
    expect(result).toBe("15.01.2025");
  });

  it("returns dash for null date", () => {
    expect(formatDate(null)).toBe("-");
  });

  it("handles ISO date strings", () => {
    const result = formatDate("2025-06-15T12:00:00Z");
    expect(result).toContain("2025");
    expect(result).toContain("06");
  });
});

describe("formatDateFull", () => {
  it("formats date with weekday", () => {
    const result = formatDateFull("2025-01-01");
    expect(result.toLowerCase()).toContain("stycznia");
    expect(result).toContain("2025");
  });
});

describe("formatMonth", () => {
  it("formats month and year correctly", () => {
    const result = formatMonth(1, 2025);
    expect(result.toLowerCase()).toContain("styczeń");
    expect(result).toContain("2025");
  });

  it("handles December correctly", () => {
    const result = formatMonth(12, 2024);
    expect(result.toLowerCase()).toContain("grudzień");
    expect(result).toContain("2024");
  });
});
