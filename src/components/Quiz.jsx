import { useState } from 'react';

export default function Quiz({ questions, onFinish }) {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [results, setResults] = useState([]); // { question, selected, correctAnswer, isCorrect }

  const question = questions[index];
  const isLast = index === questions.length - 1;

  const choose = (option) => {
    if (selected) return; // lock after first pick
    setSelected(option);
  };

  const next = () => {
    const isCorrect = selected === question.correctAnswer;
    const updated = [
      ...results,
      {
        prompt: question.prompt,
        cardId: question.cardId,
        selected,
        correctAnswer: question.correctAnswer,
        isCorrect,
      },
    ];

    if (isLast) {
      onFinish(updated);
    } else {
      setResults(updated);
      setSelected(null);
      setIndex((i) => i + 1);
    }
  };

  const letters = ['A', 'B', 'C', 'D'];

  return (
    <div>
      <div className="progress-track" style={{ marginBottom: 20 }}>
        <div
          className="progress-fill"
          style={{ width: `${(index / questions.length) * 100}%` }}
        />
      </div>

      <div className="quiz-card">
        <p className="quiz-prompt">{question.prompt}</p>

        <div className="quiz-options">
          {question.options.map((option, i) => {
            let cls = 'quiz-option';
            if (selected) {
              if (option === question.correctAnswer) cls += ' correct';
              else if (option === selected) cls += ' incorrect';
            }
            return (
              <button
                key={option}
                type="button"
                className={cls}
                disabled={!!selected}
                onClick={() => choose(option)}
              >
                <span className="tab">{letters[i]}</span>
                {option}
              </button>
            );
          })}
        </div>

        <div className="quiz-footer">
          <button
            type="button"
            className="btn btn-primary"
            disabled={!selected}
            onClick={next}
          >
            {isLast ? 'See results' : 'Next question'}
          </button>
        </div>
      </div>
    </div>
  );
}
