import { useState } from 'react';

const SAMPLE_NOTES = `Mitochondria: the organelle that produces most of a cell's ATP through cellular respiration.
Photosynthesis: the process plants use to convert light energy into chemical energy.
The French Revolution began in 1789 and led to the end of the monarchy in France.
Osmosis is the movement of water molecules across a semi-permeable membrane from low to high solute concentration.
Newton's second law states that force equals mass times acceleration.
The mitochondria has its own DNA, separate from the nucleus.`;

export default function SetupScreen({ onGenerate }) {
  const [notes, setNotes] = useState('');
  const [maxCards, setMaxCards] = useState(10);

  const canGenerate = notes.trim().length > 20;

  return (
    <div className="stage">
      <div>
        <h1 className="headline">Turn your notes into a deck.</h1>
        <p className="subhead">
          Paste a topic, a paragraph, or a list of "Term: definition" lines.
          Deckhand builds flashcards and a quiz from what you paste — no
          account, no API key, works fully offline.
        </p>
      </div>

      <textarea
        className="notes-input"
        placeholder="Paste your notes here…"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
      />

      <div className="setup-row">
        <button
          type="button"
          className="sample-link"
          onClick={() => setNotes(SAMPLE_NOTES)}
        >
          Try sample notes
        </button>

        <div className="card-count">
          <label htmlFor="maxCards">Cards</label>
          <input
            id="maxCards"
            type="range"
            min={4}
            max={20}
            value={maxCards}
            onChange={(e) => setMaxCards(Number(e.target.value))}
          />
          <span>{maxCards}</span>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          disabled={!canGenerate}
          onClick={() => onGenerate(notes, maxCards)}
        >
          Generate deck
        </button>
      </div>
    </div>
  );
}
