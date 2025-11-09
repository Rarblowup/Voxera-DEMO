import React, { useState, useMemo, useRef } from 'react';
import { CallSummary } from '../types';
import { AnalyticsIcon, TrophyIcon, TargetIcon } from './icons';
import CallDetailModal from './CallDetailModal';

interface AnalyticsProps {
  callHistory: CallSummary[];
  onStartPractice: () => void;
}

// A radial progress component for the main score
const OverallScoreProgress: React.FC<{ score: number }> = ({ score }) => {
    const radius = 60;
    const circumference = 2 * Math.PI * radius;
    // Ensure offset doesn't go beyond circumference for scores > 10
    const scorePercentage = Math.min(1, score / 10);
    const offset = circumference - scorePercentage * circumference;

    return (
        <div className="relative w-40 h-40">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 128 128">
                <circle className="text-zinc-800" strokeWidth="8" stroke="currentColor" fill="transparent" r={radius} cx="64" cy="64" />
                <circle
                    className="text-white"
                    strokeWidth="8"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="transparent"
                    r={radius}
                    cx="64"
                    cy="64"
                    style={{ transition: 'stroke-dashoffset 1s ease-out', filter: 'drop-shadow(0 0 8px rgba(255,255,255,0.7))' }}
                />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-bold text-white">{score.toFixed(1)}</span>
                <span className="text-sm text-zinc-400">Overall</span>
            </div>
        </div>
    );
};

// A multi-line graph for performance trends
const PerformanceLineGraph: React.FC<{ data: { confidence: number[], clarity: number[], stability: number[] } }> = ({ data }) => {
    const [visibleLines, setVisibleLines] = useState({
        confidence: true,
        clarity: true,
        stability: true,
    });
    const [tooltip, setTooltip] = useState<{ metric: string; value: number; x: number; y: number; } | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    if (data.confidence.length < 2) {
        return <div className="text-center text-zinc-500 py-8 h-56 flex items-center justify-center">Complete one more call to see your trend.</div>;
    }

    const toggleVisibility = (line: keyof typeof visibleLines) => {
        setVisibleLines(prev => ({ ...prev, [line]: !prev[line] }));
    };
    
    const lineMetrics = [
        { key: 'confidence', name: 'Confidence', color: '#FFFFFF', strokeDasharray: 'none', glow: true },
        { key: 'clarity', name: 'Clarity', color: '#a1a1aa', strokeDasharray: '8 4', glow: false }, // zinc-400, dashed
        { key: 'stability', name: 'Stability', color: '#71717a', strokeDasharray: '2 5', glow: false }, // zinc-500, dotted
    ] as const;

    const SVG_WIDTH = 300;
    const SVG_HEIGHT = 100;
    const dataLength = data.confidence.length;
    
    const getPoints = (metricData: number[]) => metricData.map((p, i) => `${i * (SVG_WIDTH / (dataLength - 1))},${SVG_HEIGHT - p * 10}`).join(' ');

    return (
      <div className="w-full">
        <div className="w-full h-48 relative" ref={containerRef}>
            {tooltip && (
                <div
                    className="absolute bg-zinc-800 text-white text-xs rounded-md px-2 py-1 pointer-events-none transition-opacity duration-200 shadow-lg z-10"
                    style={{
                        left: tooltip.x,
                        top: tooltip.y - 30, // Position above the point
                        transform: 'translateX(-50%)',
                    }}
                >
                    {tooltip.metric}: <strong>{tooltip.value.toFixed(1)}</strong>
                </div>
            )}
            <svg viewBox={`0 0 ${SVG_WIDTH + 20} ${SVG_HEIGHT + 5}`} className="w-full h-full" preserveAspectRatio="none">
              {/* Grid lines */}
              {[0, 5, 10].map(val => (
                <line 
                  key={val}
                  x1="0" y1={SVG_HEIGHT - val * 10} 
                  x2={SVG_WIDTH} y2={SVG_HEIGHT - val * 10} 
                  stroke="#3f3f46" strokeWidth="0.5" 
                />
              ))}
              {/* Y-axis labels */}
              <g className="text-xs text-zinc-500" style={{ userSelect: 'none' }}>
                  <text x={SVG_WIDTH + 4} y={1} dominantBaseline="middle">10</text>
                  <text x={SVG_WIDTH + 4} y={SVG_HEIGHT / 2} dominantBaseline="middle">5</text>
                  <text x={SVG_WIDTH + 4} y={SVG_HEIGHT} dominantBaseline="middle">0</text>
              </g>
              
              {lineMetrics.map(({ key, color, strokeDasharray, glow, name }, index) => {
                if (!visibleLines[key]) return null;
                const points = getPoints(data[key]);
                return (
                    <g key={key}>
                        <polyline
                          fill="none"
                          stroke={color}
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeDasharray={strokeDasharray}
                          points={points}
                          style={{
                              filter: glow ? 'drop-shadow(0 0 5px rgba(255,255,255,0.7))' : 'none',
                              strokeDasharray: 1000,
                              strokeDashoffset: 1000,
                              animation: `line-draw 1.5s ease-out forwards ${index * 0.2}s`
                          }}
                        />
                         {data[key].map((p, i) => {
                             const cx = i * (SVG_WIDTH / (dataLength - 1));
                             const cy = SVG_HEIGHT - p * 10;
                             return (
                                <g key={`${key}-point-${i}`}>
                                    <circle
                                        cx={cx} cy={cy} r="3"
                                        fill={color} stroke="#0B0B0B" strokeWidth="1.5"
                                        style={{ animation: `fade-in 0.5s ease-out forwards ${index * 0.2 + 0.5 + i * 0.1}s`, opacity: 0 }}
                                    />
                                    <circle
                                        cx={cx} cy={cy} r="10"
                                        fill="transparent"
                                        className="cursor-pointer"
                                        onMouseEnter={() => setTooltip({ metric: name, value: p, x: cx * ((containerRef.current?.clientWidth || SVG_WIDTH) / SVG_WIDTH) , y: cy })}
                                        onMouseLeave={() => setTooltip(null)}
                                    />
                                </g>
                             )
                         })}
                    </g>
                )
              })}
            </svg>
        </div>
        <div className="flex justify-center space-x-6 mt-4 text-sm">
            {lineMetrics.map(({ key, name, color, strokeDasharray }) => (
                <button 
                    key={key} 
                    onClick={() => toggleVisibility(key)}
                    className={`flex items-center transition-opacity duration-300 ${visibleLines[key] ? 'opacity-100' : 'opacity-40'}`}
                >
                    <div className="w-6 h-2 mr-2">
                        <svg viewBox="0 0 24 4" className="w-full h-full">
                           <line x1="0" y1="2" x2="24" y2="2" stroke={color} strokeWidth="3" strokeDasharray={strokeDasharray} />
                        </svg>
                    </div>
                    <span className="text-zinc-300">{name}</span>
                </button>
            ))}
        </div>
      </div>
    );
};


const AnalyticsScreen: React.FC<AnalyticsProps> = ({ callHistory, onStartPractice }) => {
    const [selectedCall, setSelectedCall] = useState<CallSummary | null>(null);

    const analyticsData = useMemo(() => {
        if (!callHistory || callHistory.length === 0) {
            return null;
        }

        const totalCalls = callHistory.length;
        // Ensure feedback scores are treated as numbers before arithmetic operations.
        const avgConfidence = callHistory.reduce((sum, call) => sum + Number(call.feedback.confidence), 0) / totalCalls;
        const avgClarity = callHistory.reduce((sum, call) => sum + Number(call.feedback.clarity), 0) / totalCalls;
        const avgStability = callHistory.reduce((sum, call) => sum + Number(call.feedback.emotionalStability), 0) / totalCalls;
        const overallScore = (avgConfidence + avgClarity + avgStability) / 3;

        const trendData = (metric: 'confidence' | 'clarity' | 'emotionalStability') => 
            callHistory.slice(0, 10).map(c => Number(c.feedback[metric])).reverse();

        const allStrengths = callHistory.flatMap(c => c.feedback.strengths);
        const strengthCounts = allStrengths.reduce((acc: Record<string, number>, strength) => {
            acc[strength] = (acc[strength] || 0) + 1;
            return acc;
        }, {});
        const topStrengths = Object.entries(strengthCounts).sort((a, b) => b[1] - a[1]).slice(0, 3).map(entry => entry[0]);

        const improvementAreas = callHistory.slice(0, 3).map(c => c.feedback.summary);

        return {
            totalCalls,
            overallScore,
            avgConfidence,
            avgClarity,
            avgStability,
            trends: {
                confidence: trendData('confidence'),
                clarity: trendData('clarity'),
                stability: trendData('emotionalStability'),
            },
            topStrengths,
            improvementAreas,
        };
    }, [callHistory]);

    if (!analyticsData) {
        return (
            <div className="h-full w-full flex flex-col items-center justify-center p-6 bg-black text-white text-center animate-fade-in">
                <div className="w-24 h-24 bg-zinc-900 border-2 border-zinc-800 rounded-full flex items-center justify-center mb-6">
                    <AnalyticsIcon className="w-10 h-10 text-zinc-600" />
                </div>
                <h1 className="text-2xl font-bold">No Analytics Yet</h1>
                <p className="text-zinc-400 mt-2 mb-6 max-w-xs">Complete your first call to see your progress and get personalized feedback.</p>
                <button 
                    onClick={onStartPractice}
                    className="bg-white text-black font-bold py-3 px-8 rounded-full text-lg animate-pulse-glow"
                >
                    Start First Call
                </button>
            </div>
        );
    }

    return (
        <div className="h-full w-full p-6 bg-black text-white overflow-y-auto space-y-8">
            {selectedCall && <CallDetailModal call={selectedCall} onClose={() => setSelectedCall(null)} />}

            <header className="animate-parallax-rise premium-animation">
                <h1 className="text-3xl font-bold text-white">Analytics</h1>
                <p className="text-zinc-400">Your journey to masterful communication.</p>
            </header>

            <section className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex flex-col items-center justify-center animate-parallax-rise premium-animation" style={{ animationDelay: '100ms' }}>
                <OverallScoreProgress score={analyticsData.overallScore} />
                <div className="flex justify-around w-full mt-6 text-center">
                    <div>
                        <p className="text-xs text-zinc-400">Confidence</p>
                        <p className="text-xl font-semibold">{analyticsData.avgConfidence.toFixed(1)}</p>
                    </div>
                    <div>
                        <p className="text-xs text-zinc-400">Clarity</p>
                        <p className="text-xl font-semibold">{analyticsData.avgClarity.toFixed(1)}</p>
                    </div>
                     <div>
                        <p className="text-xs text-zinc-400">Stability</p>
                        <p className="text-xl font-semibold">{analyticsData.avgStability.toFixed(1)}</p>
                    </div>
                </div>
            </section>

            <section className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 animate-parallax-rise premium-animation" style={{ animationDelay: '200ms' }}>
                <h3 className="text-lg font-bold mb-4">Performance Over Last {analyticsData.trends.confidence.length} Calls</h3>
                <PerformanceLineGraph data={analyticsData.trends} />
            </section>
            
            <section className="animate-parallax-rise premium-animation" style={{ animationDelay: '300ms' }}>
                <h3 className="text-lg font-bold mb-4">Key Insights</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
                        <h4 className="font-semibold mb-3 flex items-center text-green-400"><TrophyIcon className="w-5 h-5 mr-2" /> Common Strengths</h4>
                        <ul className="space-y-2 text-sm text-zinc-300">
                            {analyticsData.topStrengths.map((s, i) => <li key={i}>- {s}</li>)}
                        </ul>
                    </div>
                     <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
                        <h4 className="font-semibold mb-3 flex items-center text-yellow-400"><TargetIcon className="w-5 h-5 mr-2" /> Recent Feedback</h4>
                        <ul className="space-y-2 text-sm text-zinc-300 italic">
                             {analyticsData.improvementAreas.map((s, i) => <li key={i}>"{s}"</li>)}
                        </ul>
                    </div>
                </div>
            </section>

            <section className="animate-parallax-rise premium-animation" style={{ animationDelay: '400ms' }}>
                <h3 className="text-lg font-bold mb-4">Full Call History</h3>
                <div className="space-y-3">
                    {callHistory.map((call, index) => (
                        <button 
                            key={call.id} 
                            onClick={() => setSelectedCall(call)}
                            className="w-full text-left bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex items-center justify-between transition-all duration-300 hover:bg-zinc-800 hover:scale-[1.02] animate-parallax-rise premium-animation"
                            style={{ animationDelay: `${index * 100}ms` }}
                        >
                            <div>
                                <p className="font-semibold">{call.personality.name}</p>
                                <p className="text-sm text-zinc-400">{call.date.toLocaleDateString()}</p>
                            </div>
                            <div className="text-right">
                                {/* FIX: Explicitly cast feedback properties to Number to resolve arithmetic type error. */}
                                <p className="font-semibold text-lg">{((Number(call.feedback.confidence) + Number(call.feedback.clarity) + Number(call.feedback.emotionalStability)) / 3).toFixed(1)}</p>
                                <p className="text-sm text-zinc-500">Overall</p>
                            </div>
                        </button>
                    ))}
                </div>
            </section>

             <section className="text-center py-4 animate-parallax-rise premium-animation" style={{ animationDelay: '500ms' }}>
                <button 
                    onClick={onStartPractice}
                    className="bg-white text-black font-bold py-3 px-8 rounded-full text-lg animate-pulse-glow transition-transform duration-200 hover:scale-105 active:scale-100"
                >
                    Start Next Practice
                </button>
            </section>
        </div>
    );
};

export default AnalyticsScreen;