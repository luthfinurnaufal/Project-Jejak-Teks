import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";

test("semua query versi modul memakai satu nilai yang sama", () => {
  const files = [
    ...readdirSync("public/assets/js").filter((name) => name.endsWith(".js")).map((name) => `public/assets/js/${name}`),
    ...readdirSync("public/assets/js/ui").filter((name) => name.endsWith(".js")).map((name) => `public/assets/js/ui/${name}`),
    ...readdirSync("public/assets/js/features").filter((name) => name.endsWith(".js")).map((name) => `public/assets/js/features/${name}`),
    "public/index.html",
    "public/profil.html"
  ];
  const versions = new Set();
  for (const file of files) {
    const text = readFileSync(file, "utf8");
    for (const match of text.matchAll(/\?v=([\w-]+)/g)) versions.add(match[1]);
  }
  assert.equal(versions.size, 1, `query versi tidak seragam: ${[...versions].join(", ")}`);
});
