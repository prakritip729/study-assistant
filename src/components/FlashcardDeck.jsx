import { useState } from 'react';

function Flashcard({ card, flipped, onFlip }) {
  return (
    <div className="flashcard-wrap">
      <div
        className={`flashcard ${flipped ? 'flipped' : ''}`}
        onClick={onFlip}
        role="button"
        tabIndex={0}
        aria-label={flipped ? 'Showing answer, click to flip back' : 'Showing question, click to reveal answer'}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onFlip();
          }
        }}
      >
        <div className="flashcard-face">
          <span className="face-label">Question</span>
          <span className="face-content">{card.question}</span>
          <span className="face-hint">Click to flip</span>
        </div>
        <div className="flashcard-face flashcard-back">
          <span className="face-label">Answer</span>
          <span className="face-content">{card.answer}</span>
          <span className="face-hint">Click to flip back</span>
        </div>
      </div>
    </div>
  );
}

export default function FlashcardDeck({ cards }) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const card = cards[index];

  const go = (delta) => {
    setFlipped(false);
    setIndex((i) => Math.min(Math.max(i + delta, 0), cards.length - 1));
  };

  if (!card) return <p className="empty-note">No cards yet.</p>;

  return (
    <div>
      <Flashcard card={card} flipped={flipped} onFlip={() => setFlipped((f) => !f)} />

      <div className="flashcard-controls">
        <button className="icon-btn" onClick={() => go(-1)} disabled={index === 0} aria-label="Previous card">‹</button>

        <div className="dots">
          {cards.map((c, i) => (
            <span key={c.id} className={`dot ${i === index ? 'current' : ''}`} />
          ))}
        </div>

        <button className="icon-btn" onClick={() => go(1)} disabled={index === cards.length - 1} aria-label="Next card">›</button>
      </div>
    </div>
  );
}
