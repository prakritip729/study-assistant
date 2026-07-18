// generateStudySet.js
// Turns raw pasted notes into a set of flashcards + a matching multiple-choice
// quiz, entirely on-device (no API calls, no network dependency).
//
// Strategy:
// 1. Split notes into candidate "facts" — either explicit "Term: Definition"
//    lines, or standalone sentences.
// 2. For explicit pairs, use them directly as Q/A flashcards.
// 3. For plain sentences, build a cloze (fill-in-the-blank) card by hiding
//    the most "important" word/phrase in the sentence.
// 4. Build a 4-option multiple-choice quiz from the flashcard answers,
//    borrowing distractors from other cards in the same deck.

const STOPWORDS = new Set([
  'the', 'a', 'an', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'of', 'in', 'on', 'at', 'to', 'for', 'and', 'or', 'but', 'so', 'if',
  'this', 'that', 'these', 'those', 'it', 'its', 'as', 'by', 'with',
  'from', 'into', 'than', 'then', 'there', 'here', 'which', 'who',
  'whom', 'has', 'have', 'had', 'not', 'no', 'do', 'does', 'did',
  'can', 'could', 'will', 'would', 'should', 'may', 'might', 'must',
  'also', 'such', 'each', 'other', 'more', 'most', 'some', 'any',
  'we', 'you', 'they', 'he', 'she', 'i', 'their', 'his', 'her'
]);

function splitIntoLines(notes) {
  return notes
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
}

function splitIntoSentences(text) {
  return text
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?])\s+(?=[A-Z0-9])/)
    .map((s) => s.trim())
    .filter((s) => s.length > 12);
}

// Picks the most "salient" word or short phrase in a sentence to blank out —
// prefers capitalized proper nouns / longer or rarer words over stopwords.
function pickBlankTarget(sentence) {
  const words = sentence.match(/[A-Za-z][A-Za-z'-]*/g) || [];
  let best = null;
  let bestScore = -Infinity;

  words.forEach((w, idx) => {
    const lower = w.toLowerCase();
    if (STOPWORDS.has(lower)) return;
    if (idx === 0) return; // skip sentence-initial word (often just capitalized)

    let score = w.length;
    if (/^[A-Z]/.test(w)) score += 4; // proper nouns / key terms
    if (/\d/.test(w)) score += 2; // numbers/dates are testable facts
    if (score > bestScore) {
      bestScore = score;
      best = w;
    }
  });

  return best;
}

function toClozeCard(sentence, id) {
  const target = pickBlankTarget(sentence);
  if (!target) return null;

  // Blank only the first whole-word occurrence.
  const re = new RegExp(`\\b${target.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`);
  const question = sentence.replace(re, '______');
  if (question === sentence) return null;

  return {
    id,
    question,
    answer: target,
    source: sentence,
  };
}

function parseExplicitPair(line) {
  const match = line.match(/^(.{2,80}?)\s*[:\u2013-]\s+(.{2,240})$/);
  if (!match) return null;
  const [, term, def] = match;
  if (term.split(' ').length > 8) return null; // too long to be a "term"
  return { question: term.trim(), answer: def.trim(), source: line };
}

export function generateStudySet(notes, { maxCards = 12 } = {}) {
  const lines = splitIntoLines(notes);
  const cards = [];
  const usedSource = new Set();

  // Pass 1: explicit term/definition lines.
  lines.forEach((line) => {
    const pair = parseExplicitPair(line);
    if (pair && !usedSource.has(pair.source)) {
      cards.push({ id: `c${cards.length}`, ...pair, type: 'direct' });
      usedSource.add(pair.source);
    }
  });

  // Pass 2: cloze cards from remaining sentences.
  const remainingText = lines
    .filter((l) => !usedSource.has(l))
    .join(' ');
  const sentences = splitIntoSentences(remainingText);

  sentences.forEach((sentence) => {
    if (cards.length >= maxCards) return;
    const card = toClozeCard(sentence, `c${cards.length}`);
    if (card) cards.push({ ...card, type: 'cloze' });
  });

  return cards.slice(0, maxCards);
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Builds a 4-option multiple-choice question for a single card, pulling
// distractors from the answers of the other cards in the deck.
export function buildQuizFromCards(cards) {
  const pool = cards.map((c) => c.answer);

  return shuffle(cards).map((card) => {
    const others = shuffle(
      pool.filter((a) => a.toLowerCase() !== card.answer.toLowerCase())
    ).slice(0, 3);

    // Pad with generic distractors if the deck is too small for 3 unique ones.
    while (others.length < 3) {
      others.push(`Not "${card.answer}"`);
    }

    const options = shuffle([card.answer, ...others]);

    return {
      id: card.id,
      prompt: card.question,
      options,
      correctAnswer: card.answer,
      cardId: card.id,
    };
  });
}
