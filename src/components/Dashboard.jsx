import React from 'react';
import { Link } from 'react-router-dom';
import { getStats, getCards } from '../db/indexedDB';
import { Clock, CheckSquare, BarChart3 } from 'lucide-react';
import { useState, useEffect } from 'react';

const Plus = (props) => (
  <svg {...props} width={props.size || 18} height={props.size || 18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19"></line>
    <line x1="5" y1="12" x2="19" y2="12"></line>
  </svg>
);

const Play = (props) => (
  <svg {...props} width={props.size || 18} height={props.size || 18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="5 12 12 19 19 12"></polygon>
  </svg>
);

export function Dashboard() {
  const [stats, setStats] = useState({ reviewedToday: 0, totalMins: 0, timerMins: 25, quizCount: 5 });
  const [totalCards, setTotalCards] = useState(0);
  const [recentCards, setRecentCards] = useState([]);

  useEffect(() => {
    loadStats();
    loadCards();
  }, []);

  const loadStats = async () => {
    const data = await getStats();
    setStats(data);
  };

  const loadCards = async () => {
    const data = await getCards();
    setTotalCards(data.length);
    setRecentCards(data.slice(0, 3));
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid grid-cols-3 gap-4">
        <StatCard
          icon={<Clock size={20} />}
          title="Total Cards"
          value={totalCards}
          color="indigo"
        />
        <StatCard
          icon={<CheckSquare size={20} />}
          title="Reviewed Today"
          value={stats.reviewedToday || 0}
          color="emerald"
        />
        <StatCard
          icon={<BarChart3 size={20} />}
          title="Focus Min"
          value={stats.totalMins || 0}
          color="purple"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <Link
              to="/cards"
              className="btn bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-lg shadow-indigo-500/30"
            >
              <Plus size={18} className="mr-2" />
              Manage Cards
            </Link>
            <Link
              to="/quiz"
              className="btn bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-500/30"
            >
              <Play size={18} className="mr-2" />
              Start Quiz
            </Link>
          </div>
        </div>

        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Latest Cards</h3>
          {!recentCards.length ? (
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-6 text-center">
              <p className="text-gray-500">No cards yet</p>
            </div>
          ) : (
            <div className="space-y-2">
              {recentCards.map((card, i) => (
                <div key={card.id || i} className="text-sm p-3 bg-gray-50 rounded-lg border border-gray-100">
                  <div className="font-medium text-gray-900">{card.front?.substring(0, 50)}{card.front?.length > 50 && '...'}</div>
                  <div className="text-xs text-gray-500 mt-1">{card.back?.substring(0, 60)}{card.back?.length > 60 && '...'}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, title, value, color }) {
  return (
    <div className="text-center">
      <div className={`inline-flex items-center justify-center w-12 h-12 rounded-full bg-${color}-100 mb-3`}>
        {icon}
      </div>
      <div className={`text-3xl font-bold text-${color}-600 mb-1`}>{value}</div>
      <div className="text-xs text-gray-500">{title}</div>
    </div>
  );
}