import assert from "node:assert/strict";
import test from "node:test";
import { compare, tokenize } from "../public/pembanding.js";

test("teks identik 100%, teks berbeda tidak pernah 100%", () => {
  const text = "satu dua tiga empat lima enam tujuh delapan.";
  assert.equal(compare(text, text).percentage, 100);
  assert.ok(compare(text, "satu dua tiga empat lima enam tujuh berbeda.").percentage < 100);
});

test("tumpang tindih kata menghitung kemunculan, bukan kata unik", () => {
  const result = compare("a a b", "a b b");
  assert.equal(result.sharedWordCount, 2);
});

test("teks di bawah lima kata tetap dibandingkan utuh", () => {
  assert.equal(compare("sad asd", "sad asd").percentage, 100);
  assert.equal(compare("sad asd", "sad lain").percentage, 0);
});

test("teks pendek mirip secara kata tetap 0% frasa", () => {
  assert.equal(compare("sad asd", "sad asdx").percentage, 0);
});

test("titik dan koma di antara angka dipertahankan", () => {
  assert.deepEqual(tokenize("nilai 3.14 dan 10.000 selesai"), ["nilai", "3.14", "dan", "10.000", "selesai"]);
});
