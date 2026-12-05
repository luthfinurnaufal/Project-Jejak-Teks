// Penghitungan kata dan validasi formulir.

import { tokenize } from "../core/similarity.js?v=20261205-static";

export const MIN_WORDS = 5;

export function countWords(text) {
  return tokenize(text).length;
}

export function setMessage(messageElement, text, isError = false) {
  messageElement.textContent = text;
  messageElement.classList.toggle("is-error", isError);
}

export function updateCounts(elements) {
  elements.countA.value = `${countWords(elements.textA.value)} kata`;
  elements.countB.value = `${countWords(elements.textB.value)} kata`;
}

export function clearValidation(elements) {
  elements.textA.removeAttribute("aria-invalid");
  elements.textB.removeAttribute("aria-invalid");
}

export function validateTexts(elements) {
  const textAIsShort = countWords(elements.textA.value) < MIN_WORDS;
  const textBIsShort = countWords(elements.textB.value) < MIN_WORDS;

  if (!textAIsShort && !textBIsShort) {
    clearValidation(elements);
    return true;
  }

  elements.textA.setAttribute("aria-invalid", String(textAIsShort));
  elements.textB.setAttribute("aria-invalid", String(textBIsShort));
  elements.result.hidden = true;
  setMessage(elements.message, `Setiap teks perlu sedikitnya ${MIN_WORDS} kata. Periksa kolom yang ditandai.`, true);
  (textAIsShort ? elements.textA : elements.textB).focus();
  return false;
}
