export default function ResultsSummary({ results, round, onRetestWrong, onBackToDeck }) {
  const total = results.length;
  const correct = results.filter((r) => r.isCorrect).length;
  const wrong = results.filter((r) => !r.isCorrect);
  const pct = Math.round((correct / total) * 100);

  return (
    <div className="results-card">
      <p className="score-label">
        {round > 1 ? `Retest round ${round}` : 'Quiz complete'}
      </p>
      <p className="score-big">{pct}%</p>
      <p className="score-label">{correct} of {total} correct</p>

      <div className="results-actions">
        {wrong.length > 0 && (
          <button type="button" className="btn btn-primary" onClick={() => onRetestWrong(wrong)}>
            Retest {wrong.length} wrong answer{wrong.length > 1 ? 's' : ''}
          </button>
        )}
        <button type="button" className="btn btn-ghost" onClick={onBackToDeck}>
          Back to flashcards
        </button>
      </div>

      {wrong.length > 0 && (
        <div className="wrong-list">
          {wrong.map((w, i) => (
            <div className="wrong-item" key={i}>
              <div className="wrong-q">{w.prompt}</div>
              <div className="wrong-a">
                You said "{w.selected}" — correct answer: <b>{w.correctAnswer}</b>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
