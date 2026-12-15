import { getInterpretation } from "../core/similarity.js?v=20261215-kalimat";

const MAX_DISPLAYED_MATCHES = 8;
const SHORT_TEXT_WORDS = 20;
const percentFormat = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 });

function showMatches(elements, phrases, visibleCount) {
  elements.matchList.replaceChildren();

  phrases.slice(0, visibleCount).forEach((phrase) => {
    const item = document.createElement("li");
    item.textContent = "“" + phrase + "”";
    elements.matchList.append(item);
  });

  const hasMatches = phrases.length > 0;
  const hasMoreMatches = phrases.length > MAX_DISPLAYED_MATCHES;
  const allMatchesShown = visibleCount >= phrases.length;
  elements.matchList.hidden = !hasMatches;
  elements.noMatches.hidden = hasMatches;
  elements.matchRange.hidden = !hasMoreMatches;
  elements.matchToggle.hidden = !hasMoreMatches;

  if (hasMoreMatches) {
    elements.matchRange.textContent = allMatchesShown
      ? `Menampilkan semua ${phrases.length} frasa yang sama.`
      : `Menampilkan ${visibleCount} dari ${phrases.length} frasa yang sama.`;
    elements.matchToggle.textContent = allMatchesShown
      ? "Tampilkan lebih sedikit"
      : "Tampilkan semua frasa";
    elements.matchToggle.setAttribute("aria-expanded", String(allMatchesShown));
  }
}

function showSentences(elements, sentences) {
  if (!elements.sentenceList || !elements.noSentences) return;
  elements.sentenceList.replaceChildren();

  sentences.forEach((sentence) => {
    const item = document.createElement("li");
    item.textContent = "“" + sentence + "”";
    elements.sentenceList.append(item);
  });

  const hasSentences = sentences.length > 0;
  elements.sentenceList.hidden = !hasSentences;
  elements.noSentences.hidden = hasSentences;
}

export function renderResult(elements, {
  sharedPhrases,
  percentage,
  totalPhraseOccurrencesA,
  totalPhraseOccurrencesB,
  matchedPhraseOccurrences,
  unionPhraseOccurrences,
  sharedSentences = [],
  sharedWordCount = 0,
  wordOverlapPercentage = 0,
  wordCountA = 0,
  wordCountB = 0
}) {
  const displayPercentage = matchedPhraseOccurrences > 0 && percentage === 0
    ? "<1%"
    : `${percentFormat.format(percentage)}%`;

  elements.score.textContent = displayPercentage;
  elements.matchCount.textContent = sharedPhrases.length;
  if (elements.sentenceCount) {
    elements.sentenceCount.textContent = sharedSentences.length;
  }
  if (elements.wordOverlap) {
    elements.wordOverlap.textContent = `${percentFormat.format(wordOverlapPercentage)}% (${sharedWordCount} kata)`;
  }
  if (elements.scoreOverlap) {
    elements.scoreOverlap.textContent =
      `${percentFormat.format(wordOverlapPercentage)}% tumpang tindih kata`;
  }
  if (elements.scoreShort) {
    elements.scoreShort.hidden = Math.min(wordCountA, wordCountB) >= SHORT_TEXT_WORDS;
  }
  elements.interpretation.textContent = getInterpretation(percentage, sharedPhrases.length);
  elements.resultExplainer.textContent =
    "Indeks kemiripan berdasarkan frekuensi rangkaian kata yang sama.";
  elements.scoreBreakdown.textContent =
    `Teks A: ${totalPhraseOccurrencesA} rangkaian; teks B: ${totalPhraseOccurrencesB}. `
    + `Total kecocokan: ${matchedPhraseOccurrences}; total gabungan: ${unionPhraseOccurrences}. `
    + `Perhitungan: ${matchedPhraseOccurrences} ÷ ${unionPhraseOccurrences} × 100 = ${displayPercentage}.`;

  let visibleCount = Math.min(MAX_DISPLAYED_MATCHES, sharedPhrases.length);
  const updateMatches = () => showMatches(elements, sharedPhrases, visibleCount);

  elements.matchToggle.onclick = () => {
    visibleCount = visibleCount >= sharedPhrases.length
      ? Math.min(MAX_DISPLAYED_MATCHES, sharedPhrases.length)
      : sharedPhrases.length;
    updateMatches();
  };

  showSentences(elements, sharedSentences);
  updateMatches();
  elements.result.hidden = false;
}
