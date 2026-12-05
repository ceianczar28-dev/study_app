import React, { useState, useEffect } from 'react';
import { getCards, getStats, updateStats } from '../db/indexedDB';
import { Play, RotateCcw, Check, X, Clock } from 'lucide-react';

export function Quizzes() {
  const [count, setCount] = useState(5);
  const [quizQueue, setQuizQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [totalCards, setTotalCards] = useState(0);

  useEffect(() => {
    checkCards();
  }, []);

  const checkCards = async () => {
    const data = await getCards();
    setTotalCards(data.length);
  };

  const startQuiz = async () => {
    if (totalCards === 0) return alert('Add cards first!');
    const data = await getCards();
    const shuffled = [...data].sort(() => Math.random() - 0.5).slice(0, Math.min(count, data.length));
    setQuizQueue(shuffled);
    setCurrentIndex(0);
    setShowAnswer(false);
    setScore(0);
    setFinished(false);
  };

  const resetQuiz = () => {
    setFinished(false);
    setScore(0);
    setQuizQueue([]);
    setCurrentIndex(0);
    setShowAnswer(false);
  };

  const markAnswer = async (gotIt) => {
    if (gotIt) setScore(s => s + 1);
    if (currentIndex + 1 >= quizQueue.length) {
      setFinished(true);
      const stats = await getStats();
      stats.reviewedToday += 1;
      stats.totalMins += 5;
      await updateStats('reviewedToday', stats.reviewedToday);
      await updateStats('totalMins', stats.totalMins);
    } else {
      setCurrentIndex(i => i + 1);
      setShowAnswer(false);
    }
  };

  if (finished) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Quiz Complete!</h2>
          <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 border border-emerald-200 rounded-xl p-6 mb-6">
            <div className="text-4xl font-bold text-emerald-600">
              {score}/{quizQueue.length}
            </div>
            <div className="text-sm text-emerald-700 mt-1">Correct answers</div>
            <div className="w-full bg-emerald-200 rounded-full h-2 mt-3">
              <div
                className="bg-emerald-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${(score / quizQueue.length) * 100}%` }}
              />
            </div>
          </div>
          <button
            onClick={resetQuiz}
            className="btn bg-indigo-600 hover:bg-indigo-700 text-white"
          >
            <RotateCcw size={18} className="mr-2" />
            Take Another Quiz
          </button>
        </div>
      </div>
    );
  }

  if (quizQueue.length === 0) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div>
          <label className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">🎯 Quiz Questions</span>
            <span className="text-xs text-gray-500">{totalCards} available</span>
          </label>
          <input
            type="number"
            value={count}
            onChange={(e) => setCount(Math.max(1, Math.min(e.target.value, 50)))}
            min="1"
            max="50"
            className="w-full mt-2 p-4 border border-gray-300 rounded-xl text-gray-700 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
          />
          <button
            onClick={startQuiz}
            className="btn bg-indigo-600 hover:bg-indigo-700 text-white mt-3"
          >
            <Play size={18} className="mr-2" />
            Start Quiz
          </button>
        </div>
        {totalCards === 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-center">
            <p className="text-amber-700 text-sm">
              ⚠️ Add cards first! Go to Cards tab to build your deck.
            </p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-500">
          Question <span className="font-medium text-gray-700">{currentIndex + 1}</span> / <span className="font-medium text-gray-700">{quizQueue.length}</span>
        </div>
        <div className="text-sm font-medium text-gray-600">
          Score: <span className="text-emerald-600">{score}</span>
        </div>
      </div>

      <div className="w-full bg-gray-200 rounded-full h-2">
        <div
          className="bg-indigo-500 h-2 rounded-full transition-all duration-300"
          style={{ width: `${((currentIndex + 1) / quizQueue.length) * 100}%` }}
        />
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center">
        <p className="text-xl font-semibold text-gray-900 mb-6 min-h-[60px] flex items-center justify-center">
          {quizQueue[currentIndex].front}
        </p>
        {!showAnswer && quizQueue.length > 0 && (
          <button
            onClick={() => setShowAnswer(true)}
            className="btn bg-gray-100 hover:bg-gray-200 text-gray-700"
          >
            <Play size={18} className="mr-2" />
            Reveal Answer
          </button>
        )}
        {showAnswer && (
          <div className="animate-fade-in">
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 mb-4">
              <p className="text-lg font-semibold text-emerald-700">
                {quizQueue[currentIndex].back}
              </p>
            </div>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => markAnswer(true)}
                className="btn bg-emerald-600 hover:bg-emerald-700 text-white flex-1 min-w-[100px]"
              >
                <Check size={18} className="mr-2 inline" />
                Got It
              </button>
              <button
                onClick={() => markAnswer(false)}
                className="btn bg-red-600 hover:bg-red-700 text-white flex-1 min-w-[100px]"
              >
                <X size={18} className="mr-2 inline" />
                Forgot
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}