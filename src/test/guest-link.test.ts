import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// A guest link must open the invitation directly. public/go.html does that with its own list of
// design folders, which has to match the designer's list (SIG in public/studio.html).
describe("guest invitation link", () => {
  const studio = readFileSync("public/studio.html", "utf8");
  const go = readFileSync("public/go.html", "utf8");

  it("sends /<slug> to the guest landing page, not the designer", () => {
    const route = readFileSync("src/routes/$slug.tsx", "utf8");
    expect(route).toContain("/go.html#s=${slug}");
    expect(route).not.toContain("studio.html");
  });

  it("knows every design folder the designer knows", () => {
    const start = studio.indexOf("const SIG={");
    const sig = studio.slice(start, studio.indexOf("};", start));
    const fromStudio = [...sig.matchAll(/(\w+):\{dir:"([^"]+)"/g)].map((m) => `${m[1]}:${m[2]}`).sort();
    const dirs = go.slice(go.indexOf("var DIRS={"), go.indexOf("};", go.indexOf("var DIRS={")));
    const fromGo = [...dirs.matchAll(/(\w+):"([^"]+)"/g)].map((m) => `${m[1]}:${m[2]}`).sort();
    expect(fromStudio.length).toBeGreaterThan(20);
    expect(fromGo).toEqual(fromStudio);
  });

  it("hides the designer on guest links from the first paint", () => {
    const head = studio.slice(0, studio.indexOf("</title>"));
    expect(head).toContain('className+=" guest"');
    expect(head).toContain("html.guest #builder,");
  });
});
