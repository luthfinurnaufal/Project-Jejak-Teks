// Entry point: hubungkan form, pembaca berkas, dan tampilan hasil.

import { compare } from "../../pembanding.js?v=20261215-kalimat";
import {
  extractFileText,
  getFileErrorMessage,
  MAX_FILE_SIZE_BYTES,
  SUPPORTED_FILE_EXTENSIONS
} from "./features/file-extractor.js?v=20261215-kalimat";
import {
  clearValidation,
  countWords,
  MAX_TEXT_CHARS,
  setMessage,
  updateCounts,
  validateTexts
} from "./ui/form-validation.js?v=20261215-kalimat";
import { renderResult } from "./ui/result-renderer.js?v=20261215-kalimat";
import { initThemeController } from "./ui/theme-controller.js?v=20261215-kalimat";
import { initCreatorProfiles } from "./features/creator-profile.js?v=20261215-kalimat";

function syncBackgroundMotion() {
  document.documentElement.classList.toggle("is-page-hidden", document.hidden);
}

function initMenuToggle() {
  const button = document.querySelector("#menu-toggle");
  const header = document.querySelector(".site-header");
  if (!button || !header) return;

  const icon = button.querySelector(".menu-toggle-icon");
  const backdrop = document.querySelector("#menu-backdrop");
  const setOpen = (open) => {
    header.classList.toggle("is-menu-open", open);
    button.setAttribute("aria-expanded", String(open));
    if (icon) icon.textContent = open ? "✕" : "☰";
    document.documentElement.style.overflow = open ? "hidden" : "";
  };

  button.addEventListener("click", () => {
    setOpen(!header.classList.contains("is-menu-open"));
  });
  window.matchMedia("(max-width: 1280px)").addEventListener("change", (event) => {
    if (!event.matches) setOpen(false);
  });
  if (backdrop) {
    backdrop.addEventListener("click", () => setOpen(false));
  }
  header.addEventListener("click", (event) => {
    if (event.target.closest("a")) setOpen(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && header.classList.contains("is-menu-open")) {
      setOpen(false);
      button.focus();
      return;
    }
    if (event.key !== "Tab" || !header.classList.contains("is-menu-open")) return;
    const panel = document.querySelector("#site-navigation");
    if (!panel) return;
    const focusable = [...panel.querySelectorAll("a[href], button:not([disabled])"), button];
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
}

document.addEventListener("visibilitychange", syncBackgroundMotion);
syncBackgroundMotion();
initThemeController();
initMenuToggle();
initCreatorProfiles();
window.__jejakteksReady = true;

// Elemen yang dipakai lintas handler.
const elements = {
  form: document.querySelector("#compare-form"),
  textA: document.querySelector("#text-a"),
  textB: document.querySelector("#text-b"),
  fileA: document.querySelector("#file-a"),
  fileB: document.querySelector("#file-b"),
  fileStatusA: document.querySelector("#file-status-a"),
  fileStatusB: document.querySelector("#file-status-b"),
  countA: document.querySelector("#count-a"),
  countB: document.querySelector("#count-b"),
  result: document.querySelector("#result"),
  message: document.querySelector("#form-message"),
  compareButton: document.querySelector("#compare-button"),
  clearButton: document.querySelector("#clear-button"),
  score: document.querySelector("#score"),
  scoreOverlap: document.querySelector("#score-overlap"),
  scoreShort: document.querySelector("#score-short"),
  resultExplainer: document.querySelector("#result-explainer"),
  scoreBreakdown: document.querySelector("#score-breakdown"),
  matchCount: document.querySelector("#match-count"),
  sentenceCount: document.querySelector("#sentence-count"),
  wordOverlap: document.querySelector("#word-overlap"),
  interpretation: document.querySelector("#interpretation"),
  sentenceList: document.querySelector("#sentence-list"),
  sentenceRange: document.querySelector("#sentence-range"),
  sentenceToggle: document.querySelector("#sentence-toggle"),
  noSentences: document.querySelector("#no-sentences"),
  matchList: document.querySelector("#match-list"),
  matchRange: document.querySelector("#match-range"),
  matchToggle: document.querySelector("#match-toggle"),
  noMatches: document.querySelector("#no-matches")
};

// Perbarui jumlah kata dan status setelah teks diedit.
function handleInput(event) {
  if (event.currentTarget.value.length > MAX_TEXT_CHARS) {
    if (!elements.result.hidden) elements.result.hidden = true;
    setMessage(elements.message, "Teks terlalu panjang untuk dibandingkan di browser. Persingkat teks atau bagi menjadi dua bagian.", true);
    return;
  }

  updateCounts(elements, event.currentTarget);

  const fileStatus = event.currentTarget.id === "text-a"
    ? elements.fileStatusA
    : elements.fileStatusB;

  if (fileStatus.dataset.fileName) {
    fileStatus.textContent = `Teks dari ${fileStatus.dataset.fileName} diubah`;
  }

  if (!elements.result.hidden) {
    elements.result.hidden = true;
    setMessage(elements.message, "Teks berubah. Periksa kembali untuk memperbarui hasil.");
  }

  if (!elements.textA.hasAttribute("aria-invalid") && !elements.textB.hasAttribute("aria-invalid")) return;

  const textAIsEmpty = countWords(elements.textA.value) === 0;
  const textBIsEmpty = countWords(elements.textB.value) === 0;
  elements.textA.setAttribute("aria-invalid", String(textAIsEmpty));
  elements.textB.setAttribute("aria-invalid", String(textBIsEmpty));

  if (!textAIsEmpty && !textBIsEmpty) {
    clearValidation(elements);
    setMessage(elements.message, "Kedua teks siap diperiksa.");
  }
}

async function handleFileSelection(event) {
  const input = event.currentTarget;
  const file = input.files?.[0];
  if (!file) return;

  await processFileSelection(input, file);
}

// Baca isi berkas langsung di browser.
async function processFileSelection(input, file) {
  const isReference = input.id === "file-a";
  const textArea = isReference ? elements.textA : elements.textB;
  const fileStatus = isReference ? elements.fileStatusA : elements.fileStatusB;
  const fieldName = isReference ? "teks acuan" : "teks pembanding";
  const extension = file.name.split(".").pop()?.toLocaleLowerCase("id-ID");

  delete fileStatus.dataset.fileName;
  fileStatus.classList.remove("is-error");
  elements.result.hidden = true;

  if (!SUPPORTED_FILE_EXTENSIONS.has(extension)) {
    fileStatus.textContent = "Format tidak didukung. Pilih TXT, JPEG, PNG, PDF, atau DOCX.";
    fileStatus.classList.add("is-error");
    setMessage(elements.message, "Pilih TXT, JPEG, PNG, PDF, atau DOCX.", true);
    input.value = "";
    return;
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    fileStatus.textContent = "Ukuran berkas melebihi 20 MB.";
    fileStatus.classList.add("is-error");
    setMessage(elements.message, "Pilih berkas dengan ukuran maksimal 20 MB.", true);
    input.value = "";
    return;
  }

  fileStatus.textContent = `Membaca ${file.name}...`;
  setMessage(elements.message, "Sedang membaca berkas di browser ini.");

  try {
    const extractedText = await extractFileText(file, extension, fileStatus);

    if (extractedText.trim() && extractedText.length <= MAX_TEXT_CHARS) {
      textArea.value = extractedText;
      clearValidation(elements);
      updateCounts(elements);
      fileStatus.dataset.fileName = file.name;
      fileStatus.textContent = `Dibaca: ${file.name}`;
      textArea.focus();
      setMessage(elements.message, `Teks dari berkas dimuat ke kolom ${fieldName}. Berkas diproses di browser dan tidak diunggah.`);
    } else if (extractedText.length > MAX_TEXT_CHARS) {
      fileStatus.textContent = "Teks berkas terlalu panjang untuk dibandingkan di browser. Persingkat berkasnya.";
      fileStatus.classList.add("is-error");
      setMessage(elements.message, "Teks berkas terlalu panjang. Persingkat berkas lalu coba lagi.", true);
    } else {
      fileStatus.textContent = "Tidak ada teks yang ditemukan. Coba berkas lain.";
      fileStatus.classList.add("is-error");
      setMessage(elements.message, "Tidak ada teks yang dapat dibaca dari berkas ini.", true);
    }
  } catch (error) {
    fileStatus.textContent = getFileErrorMessage(error);
    fileStatus.classList.add("is-error");
    setMessage(elements.message, fileStatus.textContent, true);
  } finally {
    input.value = "";
  }
}

// Bandingkan kedua teks dan tampilkan hasilnya.
async function handleSubmit(event) {
  event.preventDefault();
  if (!validateTexts(elements)) return;

  clearValidation(elements);
  elements.result.hidden = true;
  elements.form.setAttribute("aria-busy", "true");
  elements.compareButton.disabled = true;
  setMessage(elements.message, "Sedang membandingkan kedua teks di perangkat ini.");

  try {
    await new Promise((resolve) => window.requestAnimationFrame(resolve));
    renderResult(elements, compare(elements.textA.value, elements.textB.value));
    setMessage(elements.message, "Perbandingan selesai di perangkat ini.");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    elements.result.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "nearest" });
  } catch (error) {
    console.error(error);
    setMessage(elements.message, "Pemeriksaan gagal. Pastikan kedua teks masih tersedia, lalu coba lagi.", true);
  } finally {
    elements.form.setAttribute("aria-busy", "false");
    elements.compareButton.disabled = false;
  }
}

// Kosongkan teks dan status unggahan.
function clearTexts() {
  elements.form.reset();
  clearValidation(elements);
  updateCounts(elements);
  elements.result.hidden = true;
  elements.fileStatusA.textContent = "atau tempel teks di atas";
  elements.fileStatusB.textContent = "atau tempel teks di atas";
  elements.fileStatusA.classList.remove("is-error");
  elements.fileStatusB.classList.remove("is-error");
  delete elements.fileStatusA.dataset.fileName;
  delete elements.fileStatusB.dataset.fileName;
  setMessage(elements.message, "Teks dihapus. Tempelkan dua teks untuk memulai pemeriksaan.");
  elements.textA.focus();
}

// Pasang event handler hanya jika elemen pemeriksaan teks tersedia di halaman ini.
if (
  elements.form
  && elements.textA
  && elements.textB
  && elements.fileA
  && elements.fileB
  && elements.clearButton
) {
  elements.textA.addEventListener("input", handleInput);
  elements.textB.addEventListener("input", handleInput);
  elements.fileA.addEventListener("change", handleFileSelection);
  elements.fileB.addEventListener("change", handleFileSelection);
  elements.form.addEventListener("submit", handleSubmit);
  elements.clearButton.addEventListener("click", clearTexts);
  updateCounts(elements);
}
