import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Label } from 'recharts';

interface RadialScoreProps {
  score: number;
}

const RadialScore: React.FC<RadialScoreProps> = ({ score }) => {
  const data = [
    { name: 'Score', value: score },
    { name: 'Remaining', value: 100 - score },
  ];

  const getColor = (s: number) => {
    if (s >= 80) return '#4ade80'; // Green
    if (s >= 60) return '#fbbf24'; // Amber
    return '#f87171'; // Red
  };

  const color = getColor(score);
  const trackColor = '#262626'; // Dark grey for track

  return (
    <div className="h-full w-full relative flex items-center justify-center">
      <div className="w-48 h-48 relative">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <defs>
              <filter id="glow-score" height="300%" width="300%" x="-75%" y="-75%">
                <feGaussianBlur stdDeviation="4" result="coloredBlur" />
                <feMerge>
                  <feMergeNode in="coloredBlur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={70}
              outerRadius={85}
              startAngle={210}
              endAngle={-30}
              paddingAngle={0}
              dataKey="value"
              stroke="none"
              cornerRadius={4}
            >
              <Cell 
                key="score" 
                fill={color} 
                style={{ filter: `drop-shadow(0 0 6px ${color}80)` }}
              />
              <Cell key="rest" fill={trackColor} /> 
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-4xl font-bold text-white tracking-tighter tabular-nums" style={{ textShadow: `0 0 10px ${color}40` }}>
            {score}
          </span>
          <span className="text-xs text-neutral-500 font-medium uppercase tracking-widest mt-1">
            Score
          </span>
        </div>
      </div>
    </div>
  );
};

export default RadialScore;