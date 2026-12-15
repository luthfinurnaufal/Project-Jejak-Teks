const PHRASE_LENGTH = 5;
const MIN_SENTENCE_WORDS = 3;
const NUMERIC_DOT_TOKEN = "\uE000";

function normalizeInput(text) {
  return String(text ?? "")
    .normalize("NFKC")
    .replace(/[\u00AD\u200B-\u200D\uFEFF]/g, "")
    .replace(/[’‘]/g, "'")
    .replace(/[\u2010\u2011]/g, "-")
    .replace(/\r\n?/g, "\n")
    .toLocaleLowerCase("id-ID");
}

function splitNormalizedSegments(normalizedText) {
  // Lindungi titik di dalam angka (mis. 3.14 atau 10.000) tanpa memakai regex lookbehind.
  const protectedText = normalizedText
    .replace(/(\p{N})\.(?=\p{N})/gu, `$1${NUMERIC_DOT_TOKEN}`);

  const segments = [];
  let start = 0;
  for (const match of protectedText.matchAll(/[.!?]+|\n\s*\n/gu)) {
    segments.push({ text: protectedText.slice(start, match.index), terminated: true });
    start = match.index + match[0].length;
  }
  segments.push({ text: protectedText.slice(start), terminated: false });

  return segments
    .map((segment) => ({
      text: segment.text.replaceAll(NUMERIC_DOT_TOKEN, ".").trim(),
      terminated: segment.terminated
    }))
    .filter((segment) => segment.text);
}

const WORD_PATTERN = /\p{N}+(?:[.,]\p{N}+)*(?:['’-][\p{L}\p{N}]+)*|[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu;

function tokenizeNormalized(normalizedText) {
  return normalizedText.match(WORD_PATTERN) ?? [];
}

/**
 * Pecah teks menjadi daftar token kata/angka.
 * Titik dan koma dipertahankan hanya jika berada di antara angka (mis. 3.14, 1.000).
 */
export function tokenize(text) {
  return tokenizeNormalized(normalizeInput(text));
}

/**
 * Hitung kalimat yang diakhiri tanda titik, seru, tanya, atau baris kosong.
 */
export function countSentences(text) {
  let total = 0;
  for (const segment of splitNormalizedSegments(normalizeInput(text))) {
    if (segment.terminated && /[\p{L}\p{N}]/u.test(segment.text)) total += 1;
  }
  return total;
}

function countItems(items) {
  const counts = new Map();
  for (const item of items) {
    counts.set(item, (counts.get(item) ?? 0) + 1);
  }
  return counts;
}

function countPhrases(words, length) {
  const phrases = new Map();
  if (length < 1 || words.length < length) return phrases;

  for (let index = 0; index <= words.length - length; index += 1) {
    const phrase = words.slice(index, index + length).join(" ");
    phrases.set(phrase, (phrases.get(phrase) ?? 0) + 1);
  }

  return phrases;
}

/**
 * Ekstrak kalimat ternormalisasi dengan panjang minimal 3 kata untuk pencocokan kalimat.
 */
function extractSentencesNormalized(normalizedText) {
  const sentences = [];

  for (const segment of splitNormalizedSegments(normalizedText)) {
    const tokens = tokenizeNormalized(segment.text);
    if (segment.terminated && tokens.length >= MIN_SENTENCE_WORDS) {
      sentences.push(tokens.join(" "));
    }
  }

  return sentences;
}

export function extractSentences(text) {
  return extractSentencesNormalized(normalizeInput(text));
}

function sumCounts(counts) {
  let total = 0;
  for (const count of counts.values()) total += count;
  return total;
}

function calculateMultisetOverlap(mapA, mapB, totalA, totalB) {
  const [smaller, larger] = mapA.size <= mapB.size ? [mapA, mapB] : [mapB, mapA];
  const sharedKeys = [];
  let matchedOccurrences = 0;

  for (const [key, count] of smaller) {
    const otherCount = larger.get(key) ?? 0;
    if (otherCount > 0) {
      sharedKeys.push(key);
      matchedOccurrences += Math.min(count, otherCount);
    }
  }

  const unionOccurrences = totalA + totalB - matchedOccurrences;

  sharedKeys.sort((a, b) => a.localeCompare(b, "id"));

  let percentage = 0;
  if (unionOccurrences > 0) {
    // Jangan tampilkan 100% selama masih ada rangkaian yang tidak sama.
    percentage = matchedOccurrences === unionOccurrences
      ? 100
      : Math.min(99.9, Math.round((matchedOccurrences / unionOccurrences) * 1000) / 10);
  }

  return {
    sharedKeys,
    matchedOccurrences,
    unionOccurrences,
    percentage
  };
}

export function getInterpretation(percentage, matchCount) {
  if (matchCount === 0) {
    return "Tidak ditemukan rangkaian kata yang sama. Hal ini tidak membuktikan bahwa kedua teks sepenuhnya berbeda.";
  }

  if (percentage === 0) {
    return "Tumpang tindih frasa sangat kecil (di bawah 1%). Tinjau frasa yang sama pada daftar di bawah.";
  }

  if (percentage >= 80) {
    return "Kemiripan sangat tinggi. Periksa sumber dan konteks teks yang memiliki kesamaan.";
  }

  if (percentage >= 50) {
    return "Kemiripan cukup tinggi. Periksa frasa yang sama, kutipan, dan sumbernya.";
  }

  if (percentage >= 30) {
    return "Kemiripan sedang. Periksa bagian teks yang memiliki kesamaan.";
  }

  if (percentage >= 5) {
    return "Kemiripan rendah. Tinjau bagian teks yang memiliki kesamaan.";
  }

  return "Kemiripan sangat rendah. Tumpang tindih frasa relatif terbatas.";
}

export function compare(textA, textB) {
  const normalizedA = normalizeInput(textA);
  const normalizedB = normalizeInput(textB);
  const wordsA = tokenizeNormalized(normalizedA);
  const wordsB = tokenizeNormalized(normalizedB);
  // Panjang rangkaian mengikuti teks terpendek agar teks di bawah lima kata tetap bisa dibandingkan.
  const phraseLength = Math.min(PHRASE_LENGTH, wordsA.length, wordsB.length);
  const phrasesA = countPhrases(wordsA, phraseLength);
  const phrasesB = countPhrases(wordsB, phraseLength);
  const totalPhrasesA = sumCounts(phrasesA);
  const totalPhrasesB = sumCounts(phrasesB);
  const phraseOverlap = calculateMultisetOverlap(phrasesA, phrasesB, totalPhrasesA, totalPhrasesB);
  const wordsCountA = countItems(wordsA);
  const wordsCountB = countItems(wordsB);
  const wordOverlap = calculateMultisetOverlap(
    wordsCountA,
    wordsCountB,
    sumCounts(wordsCountA),
    sumCounts(wordsCountB)
  );

  const sentencesA = extractSentencesNormalized(normalizedA);
  const sentenceSetB = new Set(extractSentencesNormalized(normalizedB));
  const seenSharedSentences = new Set();
  const sharedSentences = [];

  for (const sentence of sentencesA) {
    if (sentenceSetB.has(sentence) && !seenSharedSentences.has(sentence)) {
      seenSharedSentences.add(sentence);
      sharedSentences.push(sentence);
    }
  }

  return {
    percentage: phraseOverlap.percentage,
    sharedPhrases: phraseOverlap.sharedKeys,
    totalPhraseOccurrencesA: totalPhrasesA,
    totalPhraseOccurrencesB: totalPhrasesB,
    matchedPhraseOccurrences: phraseOverlap.matchedOccurrences,
    unionPhraseOccurrences: phraseOverlap.unionOccurrences,
    sharedSentences,
    sharedWordCount: wordOverlap.matchedOccurrences,
    wordOverlapPercentage: wordOverlap.percentage,
    wordCountA: wordsA.length,
    wordCountB: wordsB.length
  };
}
