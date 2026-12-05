const PHRASE_LENGTH = 5;

export function tokenize(text) {
  return text
    .toLocaleLowerCase("id-ID")
    .normalize("NFKC")
    .match(/[\p{L}\p{N}]+(?:['’.-][\p{L}\p{N}]+)*/gu) ?? [];
}

function countPhrases(words) {
  const phrases = new Map();

  if (words.length < PHRASE_LENGTH) return phrases;

  for (let index = 0; index <= words.length - PHRASE_LENGTH; index += 1) {
    const phrase = words.slice(index, index + PHRASE_LENGTH).join(" ");
    phrases.set(phrase, (phrases.get(phrase) ?? 0) + 1);
  }

  return phrases;
}


export function getInterpretation(percentage, matchCount) {
  if (matchCount === 0) {
    return "Tidak ditemukan rangkaian lima kata yang sama. Hal ini tidak membuktikan bahwa kedua teks sama, dan sepenuhnya berbeda.";
  }

  if (percentage >= 80) {
    return "Kemiripan sangat tinggi. Periksa sumber dan konteks teks yang memiliki kesamaan.";
  }

  if (percentage >= 50 && percentage <= 79) {
    return "Kemiripan cukup tinggi. Periksa frasa yang sama, kutipan, dan sumbernya.";
  }

  if (percentage >= 30 && percentage <= 49){
    return "Kemiripan rendah. Periksa bagian teks yang memiliki kesamaan";
  }

  if (percentage >= 5 && percentage <= 29) {
    return "Kemiripan cukup rendah. Tinjau bagian teks yang memiliki kesamaan.";
  }

  return "Kemiripan rendah. Tumpang tindih frasa relatif terbatas.";
}


export function compare(textA, textB) {
  const phrasesA = countPhrases(tokenize(textA));
  const phrasesB = countPhrases(tokenize(textB));
  const allPhrases = new Set([...phrasesA.keys(), ...phrasesB.keys()]);
  const sharedPhrases = [...allPhrases]
    .filter((phrase) => phrasesA.has(phrase) && phrasesB.has(phrase))
    .sort((a, b) => a.localeCompare(b, "id"));
  let matchedPhraseOccurrences = 0;
  let unionPhraseOccurrences = 0;

  for (const phrase of allPhrases) {
    const countA = phrasesA.get(phrase) ?? 0;
    const countB = phrasesB.get(phrase) ?? 0;
    matchedPhraseOccurrences += Math.min(countA, countB);
    unionPhraseOccurrences += Math.max(countA, countB);
  }

  return {
    percentage: unionPhraseOccurrences === 0
      ? 0
      : Math.round((matchedPhraseOccurrences / unionPhraseOccurrences) * 100),
    sharedPhrases,
    totalPhraseOccurrencesA: [...phrasesA.values()].reduce((total, count) => total + count, 0),
    totalPhraseOccurrencesB: [...phrasesB.values()].reduce((total, count) => total + count, 0),
    matchedPhraseOccurrences,
    unionPhraseOccurrences
  };
}
