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

function splitSentenceSegments(text) {
  // Lindungi titik di dalam angka (mis. 3.14 atau 10.000) tanpa memakai regex lookbehind.
  const protectedText = normalizeInput(text)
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

/**
 * Pecah teks menjadi daftar token kata/angka.
 * Titik dan koma dipertahankan hanya jika berada di antara angka (mis. 3.14, 1.000).
 */
export function tokenize(text) {
  return normalizeInput(text)
    .match(/\p{N}+(?:[.,]\p{N}+)*(?:['’-][\p{L}\p{N}]+)*|[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) ?? [];
}

/**
 * Hitung kalimat yang diakhiri tanda titik, seru, tanya, atau baris kosong.
 */
export function countSentences(text) {
  let total = 0;
  for (const segment of splitSentenceSegments(text)) {
    if (segment.terminated && tokenize(segment.text).length > 0) total += 1;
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
export function extractSentences(text) {
  const sentences = [];

  for (const segment of splitSentenceSegments(text)) {
    const tokens = tokenize(segment.text);
    if (segment.terminated && tokens.length >= MIN_SENTENCE_WORDS) {
      sentences.push(tokens.join(" "));
    }
  }

  return sentences;
}

function calculateMultisetOverlap(mapA, mapB) {
  const allKeys = new Set([...mapA.keys(), ...mapB.keys()]);
  const sharedKeys = [];
  let matchedOccurrences = 0;
  let unionOccurrences = 0;

  for (const key of allKeys) {
    const countA = mapA.get(key) ?? 0;
    const countB = mapB.get(key) ?? 0;
    if (countA > 0 && countB > 0) sharedKeys.push(key);
    matchedOccurrences += Math.min(countA, countB);
    unionOccurrences += Math.max(countA, countB);
  }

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
  const wordsA = tokenize(textA);
  const wordsB = tokenize(textB);
  // Panjang rangkaian mengikuti teks terpendek agar teks di bawah lima kata tetap bisa dibandingkan.
  const phraseLength = Math.min(PHRASE_LENGTH, wordsA.length, wordsB.length);
  const phrasesA = countPhrases(wordsA, phraseLength);
  const phrasesB = countPhrases(wordsB, phraseLength);
  const phraseOverlap = calculateMultisetOverlap(phrasesA, phrasesB);
  const wordOverlap = calculateMultisetOverlap(countItems(wordsA), countItems(wordsB));

  const sentencesA = extractSentences(textA);
  const sentenceSetB = new Set(extractSentences(textB));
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
    totalPhraseOccurrencesA: [...phrasesA.values()].reduce((total, count) => total + count, 0),
    totalPhraseOccurrencesB: [...phrasesB.values()].reduce((total, count) => total + count, 0),
    matchedPhraseOccurrences: phraseOverlap.matchedOccurrences,
    unionPhraseOccurrences: phraseOverlap.unionOccurrences,
    sharedSentences,
    sharedWordCount: wordOverlap.matchedOccurrences,
    wordOverlapPercentage: wordOverlap.percentage,
    wordCountA: wordsA.length,
    wordCountB: wordsB.length
  };
}
