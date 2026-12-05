import { getInterpretation } from "../core/similarity.js?v=20261205-static";

const MAX_DISPLAYED_MATCHES = 8;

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

export function renderResult(elements, {
  sharedPhrases,
  percentage,
  totalPhraseOccurrencesA,
  totalPhraseOccurrencesB,
  matchedPhraseOccurrences,
  unionPhraseOccurrences
}) {
  elements.score.textContent = `${percentage}%`;
  elements.matchCount.textContent = sharedPhrases.length;
  elements.interpretation.textContent = getInterpretation(percentage, sharedPhrases.length);
  elements.resultExplainer.textContent =
    "Indeks kemiripan berdasarkan frekuensi rangkaian lima kata yang sama.";
  elements.scoreBreakdown.textContent =
    `Teks A: ${totalPhraseOccurrencesA} rangkaian; teks B: ${totalPhraseOccurrencesB}. `
    + `Total kecocokan: ${matchedPhraseOccurrences}; total gabungan: ${unionPhraseOccurrences}. `
    + `Perhitungan: ${matchedPhraseOccurrences} ÷ ${unionPhraseOccurrences} × 100 = ${percentage}%.`;

  let visibleCount = Math.min(MAX_DISPLAYED_MATCHES, sharedPhrases.length);
  const updateMatches = () => showMatches(elements, sharedPhrases, visibleCount);

  elements.matchToggle.onclick = () => {
    visibleCount = visibleCount >= sharedPhrases.length
      ? Math.min(MAX_DISPLAYED_MATCHES, sharedPhrases.length)
      : sharedPhrases.length;
    updateMatches();
  };

  updateMatches();
  elements.result.hidden = false;
}
