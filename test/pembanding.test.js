import test from "node:test";
import assert from "node:assert/strict";

import { compare, countSentences, tokenize } from "../public/pembanding.js";

test("tokenize menyatukan angka dan kata berhubung", () => {
  assert.deepEqual(
    tokenize("Harga 10.000 dan 3,14 untuk e-mail"),
    ["harga", "10.000", "dan", "3,14", "untuk", "e-mail"]
  );
});

test("countSentences hanya menghitung kalimat yang diakhiri tanda baca", () => {
  assert.equal(countSentences("Halo dunia. Ini kalimat kedua! Dan 3.14 angka?"), 3);
  assert.equal(countSentences("Satu kalimat tanpa tanda baca"), 0);
  assert.equal(countSentences("asdasdasdadsadsadas  asd asd as da sd asdasd"), 0);
});

test("countSentences tidak memecah paragraf pada baris baru", () => {
  assert.equal(countSentences("Baris pertama masih satu kalimat\nbaris kedua menyambung"), 0);
  assert.equal(countSentences("Paragraf satu.\n\nParagraf dua."), 2);
  assert.equal(countSentences("Paragraf satu\n\nParagraf dua"), 1);
});

test("teks identik 100%, teks berbeda tidak pernah 100%", () => {
  const words = Array.from({ length: 2000 }, (_, index) => `kata${index}`);
  const textA = words.join(" ");
  const textB = [...words.slice(0, -1), "berbeda"].join(" ");

  assert.equal(compare(textA, textA).percentage, 100);
  assert.equal(compare(textA, textB).percentage, 99.9);
});

test("tumpang tindih kata menghitung kemunculan, bukan kata unik", () => {
  assert.equal(compare("kata kata kata", "kata kata kata").sharedWordCount, 3);
});

test("teks di bawah lima kata tetap dibandingkan utuh", () => {
  assert.equal(compare("sad asd", "sad asd").percentage, 100);
  assert.equal(compare("sad asd", "sad lain").percentage, 0);
  assert.equal(compare("kata", "kata").percentage, 100);
  assert.equal(compare("", "").percentage, 0);
});

test("teks pendek mirip secara kata tetap 0% frasa", () => {
  const result = compare(
    "asdasdasdadsadsadas  asd asd as da sd asdasd",
    "asdasdasdadsadas  asd asd ajasd jasd jas"
  );

  assert.equal(result.percentage, 0);
  assert.equal(result.wordOverlapPercentage, 18.2);
  assert.deepEqual([result.wordCountA, result.wordCountB], [7, 6]);
});
