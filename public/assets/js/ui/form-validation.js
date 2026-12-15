// Penghitungan kata dan validasi formulir.

import { countSentences, tokenize } from "../core/similarity.js?v=20261215-kalimat";

export function countWords(text) {
  return tokenize(text).length;
}

export function setMessage(messageElement, text, isError = false) {
  messageElement.textContent = text;
  messageElement.classList.toggle("is-error", isError);
}

function formatTextMeta(text) {
  return `${countWords(text)} kata · ${countSentences(text)} kalimat`;
}

export function updateCounts(elements) {
  const countTextA = formatTextMeta(elements.textA.value);
  const countTextB = formatTextMeta(elements.textB.value);
  elements.countA.textContent = countTextA;
  elements.countB.textContent = countTextB;
}

export function clearValidation(elements) {
  elements.textA.removeAttribute("aria-invalid");
  elements.textB.removeAttribute("aria-invalid");
}

export function validateTexts(elements) {
  const textAIsEmpty = countWords(elements.textA.value) === 0;
  const textBIsEmpty = countWords(elements.textB.value) === 0;

  if (!textAIsEmpty && !textBIsEmpty) {
    clearValidation(elements);
    return true;
  }

  elements.textA.setAttribute("aria-invalid", String(textAIsEmpty));
  elements.textB.setAttribute("aria-invalid", String(textBIsEmpty));
  elements.result.hidden = true;
  setMessage(elements.message, "Isi teks di kedua kolom terlebih dahulu. Periksa kolom yang ditandai.", true);
  (textAIsEmpty ? elements.textA : elements.textB).focus();
  return false;
}
