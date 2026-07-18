# Deckhand — Study Assistant

Paste your notes, get a flashcard deck and a matching quiz. Flip through
cards, take the quiz, and retest just the questions you got wrong — as many
rounds as it takes.

Built with React + Vite. No API keys, no backend, no signup — the
note-to-flashcard generation runs entirely in the browser.

## Features

- **Paste-to-deck generation** — pulls explicit `Term: definition` lines
  directly, and turns plain sentences into fill-in-the-blank (cloze) cards
  by identifying the most salient word or phrase.
- **Flashcards** — click or press Space/Enter to flip a card between
  question and answer, styled as a physical ruled index card.
- **Quiz mode** — auto-generated 4-option multiple choice questions built
  from the deck's own answers, with instant right/wrong feedback.
- **Retest wrong answers** — after a quiz, retest only the questions you
  missed, looping until you clear them.

## Getting started

```bash
npm install
npm run dev
```

Then open the local URL Vite prints (usually `http://localhost:5173`).

To build for production:

```bash
npm run build
npm run preview
```

## Project structure

```
src/
  App.jsx                     top-level state machine (setup → cards/quiz/results)
  lib/generateStudySet.js     note parsing + flashcard/quiz generation logic
  components/
    SetupScreen.jsx           notes textarea + generate controls
    FlashcardDeck.jsx         flip card + prev/next navigation
    Quiz.jsx                  multiple-choice question flow
    ResultsSummary.jsx        score + retest-wrong-answers loop
  index.css                   design tokens and all styling
```

## How generation works

`generateStudySet.js` has no external dependencies and makes no network
calls, so the app works fully offline:

1. Lines matching `Term: definition` or `Term - definition` become direct
   flashcards.
2. Remaining text is split into sentences; each sentence has its most
   "salient" word (longest / capitalized / numeric) blanked out to form a
   cloze-style question.
3. The quiz builds 4-option questions per card, borrowing distractor
   answers from other cards in the deck and shuffling option order.

This keeps the app deterministic and instantly testable — a natural place
to later swap in a real LLM call (e.g. the Claude API) for smarter
generation without changing any UI code, since every screen just consumes
a plain `{ question, answer }` card list.

## Possible next steps

- Swap the local generator for an LLM API call for richer questions.
- Persist decks to localStorage so they survive a refresh.
- Spaced repetition scheduling instead of a flat retest loop.
