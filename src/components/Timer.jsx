import React, { useState, useEffect } from 'react';
import { getStats, updateStats } from '../db/indexedDB';
import { Play, Pause, RotateCcw } from 'lucide-react';

export function Timer({ onTimerComplete }) {
  const [minutes, setMinutes] = useState(25);
  const [remaining, setRemaining] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  useEffect(() => {
    const loadTimerMins = async () => {
      const stats = await getStats();
      if (stats.timerMins) setMinutes(stats.timerMins);
    };
    loadTimerMins();
  }, []);

  useEffect(() => {
    let interval;
    if (isRunning && remaining > 0) {
      interval = setInterval(() => {
        setRemaining(prev => {
          if (prev <= 1) {
            setIsRunning(false);
            setIsFinished(true);
            if (onTimerComplete) onTimerComplete();
            return minutes * 60;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning, remaining, minutes, onTimerComplete]);

  useEffect(() => {
    if (!isRunning && !isFinished) {
      setRemaining(minutes * 60);
    }
  }, [minutes, isRunning, isFinished]);

  const formatTime = (totalSeconds) => {
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleStart = async () => {
    if (isRunning) {
      setIsRunning(false);
    } else {
      setIsRunning(true);
      setIsFinished(false);
    }
  };

  const handleStop = async () => {
    setIsRunning(false);
    setIsFinished(false);
    setRemaining(minutes * 60);
    const stats = await getStats();
    stats.totalMins += minutes;
    await updateStats('totalMins', stats.totalMins);
    if (onTimerComplete) onTimerComplete();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <label className="flex items-center justify-between">
          <span className="text-sm font-medium text-gray-700">Focus Duration (minutes)</span>
          <span className="text-sm text-gray-500">{minutes} min</span>
        </label>
        <input
          type="range"
          min="5"
          max="180"
          value={minutes}
          onChange={(e) => setMinutes(Number(e.target.value))}
          className="w-full mt-2 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
        />
        <div className="flex justify-between text-xs text-gray-400 mt-1">
          <span>5 min</span>
          <span>180 min</span>
        </div>
      </div>

      <div className="text-center">
        <div
          className={`text-6xl md:text-7xl font-bold mb-8 ${isFinished ? 'text-emerald-600' : 'text-gray-900'}`}
        >
          {formatTime(remaining)}
        </div>

        <div className="flex gap-3 justify-center">
          <button
            onClick={isRunning ? handleStop : handleStart}
            className="btn bg-indigo-600 hover:bg-indigo-700 text-white"
          >
            {isRunning ? <Pause size={20} /> : <Play size={20} />}
            <span className="ml-2">{isRunning ? 'Pause' : 'Start'}</span>
          </button>

          <button
            onClick={() => { setIsRunning(false); setIsFinished(false); setRemaining(minutes * 60); }}
            className="btn bg-gray-100 hover:bg-gray-200 text-gray-700"
          >
            <RotateCcw size={20} />
            <span className="ml-2">Reset</span>
          </button>
        </div>
      </div>

      {isFinished && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-center animate-fade-in">
          <div className="text-emerald-700 font-semibold">
            🎉 Focus session complete!
          </div>
        </div>
      )}
    </div>
  );
}