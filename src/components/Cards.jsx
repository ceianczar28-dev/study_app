import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Sparkles } from 'lucide-react';
import { addCards, deleteCard, clearCards, getCards } from '../db/indexedDB';
import { useNavigate } from 'react-router-dom';

const X = (props) => (
  <svg {...props} width={props.size || 16} height={props.size || 16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"></line>
    <line x1="6" y1="6" x2="18" y2="18"></line>
  </svg>
);

const Play = (props) => (
  <svg {...props} width={props.size || 18} height={props.size || 18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="5 12 12 19 19 12"></polygon>
  </svg>
);

export function Cards() {
  const [cards, setCards] = useState([]);
  const [newCardsText, setNewCardsText] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    loadCards();
  }, []);

  const loadCards = async () => {
    const data = await getCards();
    setCards(data);
  };

  const handleAddCards = async () => {
    if (!newCardsText.trim()) return alert('Enter cards first!');

    const lines = newCardsText.split('\n').filter(l => l.includes('|'));
    const cardsToAdd = lines
      .map(line => {
        const [front, back] = line.split('|').map(s => s.trim());
        return front && back ? { id: Date.now() + Math.random(), front, back, createdAt: Date.now() } : null;
      })
      .filter(Boolean);

    if (cardsToAdd.length === 0) return alert('No valid cards found! Use format: front|back');

    setIsSaving(true);
    await addCards(cardsToAdd);
    await loadCards();
    setNewCardsText('');
    setIsSaving(false);
  };

  const handleClearAll = async () => {
    if (!confirm('Delete all cards? This cannot be undone.')) return;
    await clearCards();
    await loadCards();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <label className="flex items-center justify-between">
          <span className="text-sm font-medium text-gray-700">
            <span className="mr-2">📑</span>Bulk Add Cards
          </span>
        </label>
        <div className="text-xs text-gray-500 mt-1">One per line: front|back</div>
        <textarea
          value={newCardsText}
          onChange={(e) => setNewCardsText(e.target.value)}
          placeholder="CSS|Cascading Style Sheets&#10;React|JS library for building UIs"
          className="w-full mt-2 p-4 border border-gray-300 rounded-xl font-mono text-sm text-gray-700 resize-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
          rows={6}
        />
        <button
          onClick={handleAddCards}
          disabled={isSaving}
          className="btn bg-indigo-600 hover:bg-indigo-700 text-white mt-3"
        >
          <Plus size={18} className="mr-2" />
          {isSaving ? 'Saving...' : 'Save Cards'}
        </button>
      </div>

      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Your Deck</h3>
        <button
          onClick={handleClearAll}
          className="text-red-500 hover:text-red-600 text-sm font-medium flex items-center gap-1"
        >
          <Trash2 size={14} />
          Clear All
        </button>
      </div>

      {!cards.length ? (
        <div className="bg-gray-50 border-2 border-dashed border-gray-200 rounded-xl p-8 text-center">
          <Sparkles size={48} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500">Start by adding cards to build your deck</p>
        </div>
      ) : (
        <div className="space-y-2">
          {cards.map((card, i) => (
            <div key={card.id || i} className="relative p-4 bg-white border border-gray-200 rounded-xl">
              <div className="font-medium text-gray-900 text-base mb-1">{card.front}</div>
              <div className="text-sm text-gray-500">{card.back}</div>
              <button
                onClick={() => deleteCard(card.id).then(loadCards)}
                className="absolute right-4 top-4 text-red-500 hover:text-red-600"
              >
                <X size={16} />
              </button>
            </div>
          ))}
        </div>
      )}

      <button
        onClick={() => navigate('/quiz')}
        className="btn bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-lg shadow-indigo-500/30"
      >
        <Play size={18} className="mr-2" />
        Practice with Quiz
      </button>
    </div>
  );
}