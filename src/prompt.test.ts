import { buildPrompt, trimReview } from "../src/prompt";

describe("buildPrompt", () => {
  it("includes file patches", () => {
    const prompt = buildPrompt({
      title: "Fix login",
      body: "Handles edge case",
      files: [{ filename: "auth.ts", status: "modified", patch: "+const x = 1;" }],
      maxFiles: 5,
      maxDiffLines: 50,
    });
    expect(prompt).toContain("Fix login");
    expect(prompt).toContain("auth.ts");
    expect(prompt).toContain("+const x = 1");
  });

  it("caps file count", () => {
    const files = Array.from({ length: 10 }, (_, i) => ({
      filename: `f${i}.ts`,
      status: "modified",
    }));
    const prompt = buildPrompt({
      title: "Big PR",
      body: "",
      files,
      maxFiles: 3,
      maxDiffLines: 10,
    });
    expect(prompt).toContain("f0.ts");
    expect(prompt).not.toContain("f9.ts");
  });
});

describe("trimReview", () => {
  it("truncates long text", () => {
    const out = trimReview("a".repeat(100), 20);
    expect(out.length).toBeLessThan(100);
    expect(out).toContain("truncated");
  });
});
