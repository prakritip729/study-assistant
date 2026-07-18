import { useMemo, useState } from 'react';
import SetupScreen from './components/SetupScreen.jsx';
import FlashcardDeck from './components/FlashcardDeck.jsx';
import Quiz from './components/Quiz.jsx';
import ResultsSummary from './components/ResultsSummary.jsx';
import { generateStudySet, buildQuizFromCards } from './lib/generateStudySet.js';

// screen: 'setup' | 'study'
// mode:   'cards' | 'quiz' | 'results'

export default function App() {
  const [screen, setScreen] = useState('setup');
  const [mode, setMode] = useState('cards');
  const [cards, setCards] = useState([]);
  const [quizPool, setQuizPool] = useState([]); // cards currently being tested
  const [round, setRound] = useState(1);
  const [lastResults, setLastResults] = useState([]);

  const quizQuestions = useMemo(() => buildQuizFromCards(quizPool), [quizPool]);

  const handleGenerate = (notes, maxCards) => {
    const generated = generateStudySet(notes, { maxCards });
    setCards(generated);
    setQuizPool(generated);
    setRound(1);
    setMode('cards');
    setScreen('study');
  };

  const startQuiz = (pool = cards, roundNum = 1) => {
    setQuizPool(pool);
    setRound(roundNum);
    setMode('quiz');
  };

  const handleQuizFinish = (results) => {
    setLastResults(results);
    setMode('results');
  };

  const handleRetestWrong = (wrongResults) => {
    const wrongCardIds = new Set(wrongResults.map((r) => r.cardId));
    const wrongCards = cards.filter((c) => wrongCardIds.has(c.id));
    startQuiz(wrongCards, round + 1);
  };

  const reset = () => {
    setScreen('setup');
    setCards([]);
    setQuizPool([]);
    setRound(1);
    setLastResults([]);
    setMode('cards');
  };

  return (
    <div className="app-shell">
      <div className="brand">
        <span className="brand-mark">DECKHAND</span>
        <span className="brand-name">Study Assistant</span>
      </div>

      {screen === 'setup' && <SetupScreen onGenerate={handleGenerate} />}

      {screen === 'study' && (
        <div className="stage">
          <div className="stage-header">
            <div className="mode-tabs">
              <button
                className={`mode-tab ${mode === 'cards' ? 'active' : ''}`}
                onClick={() => setMode('cards')}
              >
                Flashcards
              </button>
              <button
                className={`mode-tab ${mode !== 'cards' ? 'active' : ''}`}
                onClick={() => startQuiz(cards, 1)}
              >
                Quiz
              </button>
            </div>
            <span className="counter">{cards.length} cards · <button className="sample-link" onClick={reset} style={{fontFamily:'inherit'}}>new deck</button></span>
          </div>

          {mode === 'cards' && <FlashcardDeck cards={cards} />}

          {mode === 'quiz' && quizQuestions.length > 0 && (
            <Quiz questions={quizQuestions} onFinish={handleQuizFinish} />
          )}

          {mode === 'results' && (
            <ResultsSummary
              results={lastResults}
              round={round}
              onRetestWrong={handleRetestWrong}
              onBackToDeck={() => setMode('cards')}
            />
          )}
        </div>
      )}
    </div>
  );
}
