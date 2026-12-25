import { describe, expect, test } from "vitest";
import { dotGrid, recognitionHeading, scoreCase } from "@/lib/public/recognition";

describe("heading", () => {
  test("counts first places in words", () => {
    expect(recognitionHeading(["1st place", "First Place"])).toEqual({ text: "Two first places", counted: true });
    expect(recognitionHeading(["1st"])).toEqual({ text: "One first place", counted: true });
  });

  test.each([[["1st place", "2nd place"]], [["1st place", undefined]], [["Winner"]], [[]]])("is Recognition for %j", (places) => {
    expect(recognitionHeading(places)).toEqual({ text: "Recognition", counted: false });
  });
});

describe("dots", () => {
  test("100 points: 10 columns on the left", () => {
    expect(dotGrid(88, 100)).toEqual({ total: 100, lit: 88, cols: 10, rows: 10, centred: false });
  });

  test("1,000 points: 40 columns, centred", () => {
    expect(dotGrid(836, 1000)).toEqual({ total: 1000, lit: 836, cols: 40, rows: 25, centred: true });
  });

  test("over 1,000 points: 1,000 dots lit in proportion", () => {
    expect(dotGrid(1500, 2000)).toMatchObject({ total: 1000, lit: 750 });
  });

  test("few points keep the cells of 100", () => {
    expect(dotGrid(3, 5)).toMatchObject({ total: 5, cols: 10, rows: 10 });
  });
});

describe("score case", () => {
  test("both numbers win over the text, and 0 counts", () => {
    expect(scoreCase({ score: "0 of 10", scoreValue: 0, scoreMax: 10 })).toEqual({ kind: "dots", value: 0, max: 10 });
  });

  test("only the older text", () => {
    expect(scoreCase({ score: "836 of 1,000" })).toEqual({ kind: "text", text: "836 of 1,000" });
  });

  test("neither", () => {
    expect(scoreCase({})).toEqual({ kind: "none" });
  });
});
