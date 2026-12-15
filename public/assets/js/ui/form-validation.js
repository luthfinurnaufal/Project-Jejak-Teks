// Penghitungan kata dan validasi formulir.

import { countSentences, tokenize } from "../../../pembanding.js?v=20261215-kalimat";

export const MAX_TEXT_CHARS = 200_000;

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

export function updateCounts(elements, changedElement = null) {
  if (!changedElement || changedElement === elements.textA) {
    elements.countA.textContent = formatTextMeta(elements.textA.value);
  }
  if (!changedElement || changedElement === elements.textB) {
    elements.countB.textContent = formatTextMeta(elements.textB.value);
  }
}

export function clearValidation(elements) {
  elements.textA.removeAttribute("aria-invalid");
  elements.textB.removeAttribute("aria-invalid");
}

export function validateTexts(elements) {
  if (elements.textA.value.length > MAX_TEXT_CHARS || elements.textB.value.length > MAX_TEXT_CHARS) {
    const field = elements.textA.value.length > MAX_TEXT_CHARS ? elements.textA : elements.textB;
    elements.result.hidden = true;
    setMessage(elements.message, "Teks terlalu panjang untuk dibandingkan di browser. Persingkat teks atau bagi menjadi dua bagian.", true);
    field.focus();
    return false;
  }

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
