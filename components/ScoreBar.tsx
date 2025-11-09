import React, { useEffect, useState } from 'react';

interface ScoreBarProps {
  label: string;
  score: number;
  delay: number;
}

const ScoreBar: React.FC<ScoreBarProps> = ({ label, score, delay }) => {
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      // score * 10 to get percentage, capped at 100
      setWidth(Math.min(score * 10, 100));
    }, delay);
    return () => clearTimeout(timer);
  }, [score, delay]);

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-1">
        <span className="text-gray-300 text-lg">{label}</span>
        <span className="text-white font-bold text-xl">{score.toFixed(1)}/10</span>
      </div>
      <div className="w-full bg-gray-700 rounded-full h-3">
        <div 
          className="bg-white rounded-full h-3 shadow-[0_0_10px_rgba(255,255,255,0.8)] transition-all duration-1000 ease-out score-bar-progress" 
          style={{ width: `${width}%` }}
        ></div>
      </div>
    </div>
  );
};

export default ScoreBar;