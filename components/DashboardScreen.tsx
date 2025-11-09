import React, { useState } from 'react';
import { Personality, AppScreen, CallSummary } from '../types';
import { MicIcon, AiAvatarIcon, BrainIcon, DiamondIcon, AnalyticsIcon, LockIcon } from './icons';
import { PERSONALITIES } from '../constants';
import CallDetailModal from './CallDetailModal';

interface DashboardProps {
  userName: string;
  onStartCall: (personality: Personality) => void;
  onNavigate: (screen: AppScreen) => void;
  callHistory: CallSummary[];
  onShowPricing: () => void;
  personalities: Personality[];
  onOpenCreator: () => void;
  subscriptionStatus: 'free' | 'pro';
  onStartDemoCall: () => void;
}

const PersonalitySelectorModal: React.FC<{
    personalities: Personality[];
    onSelect: (p: Personality) => void;
    onClose: () => void;
}> = ({ personalities, onSelect, onClose }) => {
    const [selected, setSelected] = useState(0);

    const handleNext = () => setSelected(p => (p + 1) % personalities.length);
    const handlePrev = () => setSelected(p => (p - 1 + personalities.length) % personalities.length);

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center animate-backdrop-fade-in" onClick={onClose}>
            <div className="bg-zinc-900 border border-zinc-700 rounded-3xl w-full max-w-xs p-6 animate-modal-slide-up" onClick={e => e.stopPropagation()}>
                <h2 className="text-center text-xl font-bold mb-4">Choose a Scenario</h2>
                 <div className="relative h-48 flex items-center justify-center mb-4">
                    <div className="bg-zinc-800/50 rounded-2xl p-4 text-center w-full flex flex-col items-center justify-center">
                        <div className="w-16 h-16 bg-zinc-700 rounded-full flex items-center justify-center mb-2">
                            <AiAvatarIcon className="w-8 h-8 text-white" />
                        </div>
                        <h3 className="text-lg font-bold text-white">{personalities[selected].name}</h3>
                        <p className="text-zinc-400 text-xs mt-1 h-10 flex items-center justify-center">{personalities[selected].description}</p>
                    </div>
                </div>
                <div className="flex justify-center items-center mb-6">
                    <button onClick={handlePrev} className="p-2 text-zinc-500 hover:text-white transition-colors">&lt;</button>
                    <div className="flex items-center justify-center space-x-2 mx-4">
                        {personalities.map((_, index) => (
                            <div key={index} className={`w-2 h-2 rounded-full transition-all duration-300 ${index === selected ? 'bg-white scale-125' : 'bg-zinc-600'}`}></div>
                        ))}
                    </div>
                    <button onClick={handleNext} className="p-2 text-zinc-500 hover:text-white transition-colors">&gt;</button>
                </div>
                <button onClick={() => onSelect(personalities[selected])} className="w-full bg-white text-black font-bold py-3 px-6 rounded-full">
                    Start Call
                </button>
            </div>
        </div>
    )
}

const QuickActionCard: React.FC<{
    icon: React.ReactNode;
    title: string;
    onClick: () => void;
    isPro?: boolean;
}> = ({ icon, title, onClick, isPro = false }) => {
    return (
        <button
            onClick={onClick}
            className="relative bg-zinc-900/70 backdrop-blur-sm border border-zinc-800 rounded-2xl p-4 flex flex-col items-center justify-center text-center transition-all duration-200 hover:bg-zinc-800 hover:scale-105 active:scale-100 shadow-lg shadow-black/20"
        >
            {isPro && (
                <div className="absolute top-2 right-2 bg-yellow-400/80 text-black text-[10px] font-bold px-1.5 py-0.5 rounded-md">
                    PRO
                </div>
            )}
            <div className="text-white mb-2">{icon}</div>
            <p className="font-semibold text-sm">{title}</p>
        </button>
    );
};

const MiniRadialProgress: React.FC<{ label: string; score: number }> = ({ label, score }) => {
    const radius = 24;
    const circumference = 2 * Math.PI * radius;
    const offset = score > 0 ? circumference - (score / 10) * circumference : circumference;
  
    return (
      <div className="flex flex-col items-center space-y-1">
        <div className="relative w-14 h-14">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 52 52">
                <circle className="text-zinc-700" strokeWidth="4" stroke="currentColor" fill="transparent" r={radius} cx="26" cy="26" />
                <circle
                    className="text-white"
                    strokeWidth="4"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="transparent"
                    r={radius}
                    cx="26"
                    cy="26"
                    style={{ transition: 'stroke-dashoffset 0.8s ease-out' }}
                />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-sm font-bold">{score.toFixed(1)}</span>
        </div>
        <p className="text-xs text-zinc-400">{label}</p>
      </div>
    );
};


const DashboardScreen: React.FC<DashboardProps> = ({ userName, onStartCall, onNavigate, callHistory, onShowPricing, personalities, onOpenCreator, subscriptionStatus, onStartDemoCall }) => {
    const [showPersonalitySelector, setShowPersonalitySelector] = useState(false);
    const [selectedCall, setSelectedCall] = useState<CallSummary | null>(null);
    
    const isPro = subscriptionStatus === 'pro';

    // FIX: Cast feedback scores to Number for arithmetic operations.
    const avgConfidence = callHistory.length > 0 ? callHistory.reduce((acc, call) => acc + Number(call.feedback.confidence), 0) / callHistory.length : 0;
    const avgClarity = callHistory.length > 0 ? callHistory.reduce((acc, call) => acc + Number(call.feedback.clarity), 0) / callHistory.length : 0;
    const avgStability = callHistory.length > 0 ? callHistory.reduce((acc, call) => acc + Number(call.feedback.emotionalStability), 0) / callHistory.length : 0;
    const suggestionPersonality = PERSONALITIES.find(p => p.id === 'tough-boss') || PERSONALITIES[1];

    const handleStartCallClick = (personality?: Personality) => {
        if (isPro) {
            if (personality) {
                onStartCall(personality);
            } else {
                setShowPersonalitySelector(true);
            }
        } else {
            if (personality) {
                 // Even with a suggestion, a free user does the demo
                 onStartDemoCall();
            } else {
                onStartDemoCall();
            }
        }
    };
    
    const handleCreateAiClick = () => {
        if (isPro) {
            onOpenCreator();
        } else {
            onShowPricing();
        }
    };

    return (
        <div className="h-full w-full p-6 bg-black text-white overflow-y-auto space-y-8">
            {showPersonalitySelector && <PersonalitySelectorModal personalities={personalities} onSelect={onStartCall} onClose={() => setShowPersonalitySelector(false)}/>}
            {selectedCall && <CallDetailModal call={selectedCall} onClose={() => setSelectedCall(null)} />}
            
            <header className="animate-parallax-rise premium-animation">
                <h1 className="text-3xl font-bold text-white" style={{textShadow: '0 0 10px rgba(255,255,255,0.3)'}}>
                    Welcome Back, {userName} <span className="inline-block origin-bottom-right animate-wave wave-emoji" style={{filter: 'grayscale(1)'}}>👋</span>
                </h1>
                <p className="text-zinc-400">Your next call is ready.</p>
            </header>

            <section className="text-center animate-parallax-rise premium-animation" style={{ animationDelay: '100ms' }}>
                <button onClick={() => handleStartCallClick()} className="w-36 h-36 bg-zinc-900 rounded-full border-2 border-zinc-800 flex flex-col items-center justify-center mx-auto animate-pulse-glow premium-animation transition-transform hover:scale-105 active:scale-100">
                    <MicIcon className="w-12 h-12 text-white" />
                    <span className="mt-1 text-base font-semibold">{isPro ? 'Start AI Call' : 'Try Demo Call'}</span>
                </button>
            </section>
            
            <section className="animate-parallax-rise premium-animation" style={{ animationDelay: '200ms' }}>
                <div className={`grid ${isPro ? 'grid-cols-3' : 'grid-cols-4'} gap-3`}>
                    <QuickActionCard icon={<MicIcon className="w-6 h-6"/>} title="Practice" onClick={() => handleStartCallClick()} />
                    <QuickActionCard icon={<BrainIcon className="w-6 h-6"/>} title="Create AI" onClick={handleCreateAiClick} isPro={true} />
                    <QuickActionCard icon={<AnalyticsIcon className="w-6 h-6"/>} title="Analytics" onClick={() => onNavigate('analytics')} />
                    {!isPro && <QuickActionCard icon={<DiamondIcon className="w-6 h-6"/>} title="Upgrade" onClick={onShowPricing} />}
                </div>
            </section>

            <section className="animate-parallax-rise premium-animation" style={{ animationDelay: '300ms' }}>
                <h2 className="text-xl font-bold mb-4">Weekly Progress</h2>
                <button onClick={() => onNavigate('analytics')} className="w-full bg-zinc-900/70 backdrop-blur-sm border border-zinc-800 rounded-2xl p-4 flex justify-around transition-colors hover:bg-zinc-800">
                    <MiniRadialProgress label="Confidence" score={avgConfidence} />
                    <MiniRadialProgress label="Clarity" score={avgClarity} />
                    <MiniRadialProgress label="Stability" score={avgStability} />
                </button>
            </section>

            <section className="animate-parallax-rise premium-animation" style={{ animationDelay: '400ms' }}>
                <div className="bg-zinc-900/70 backdrop-blur-sm border border-zinc-800 rounded-2xl p-5 text-center">
                    <h3 className="text-base font-bold mb-2">Suggested For You</h3>
                    <p className="text-zinc-400 text-sm mb-4">Practice handling a tough negotiation with the '{suggestionPersonality.name}' scenario.</p>
                    <button onClick={() => handleStartCallClick(suggestionPersonality)} className="bg-white text-black font-bold py-2 px-6 rounded-full text-sm animate-pulse-glow">Start Now</button>
                </div>
            </section>

            <section>
                <h2 className="text-xl font-bold mb-4 animate-parallax-rise premium-animation" style={{ animationDelay: '500ms' }}>Recent Calls</h2>
                <div className="space-y-3">
                    {callHistory.length > 0 ? callHistory.slice(0, 3).map((call, index) => (
                        <button 
                          key={call.id} 
                          onClick={() => setSelectedCall(call)} 
                          className="w-full text-left bg-zinc-900/70 backdrop-blur-sm border border-zinc-800 rounded-xl p-4 flex items-center justify-between transition-all duration-300 hover:bg-zinc-800 hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-zinc-600 shadow-lg shadow-black/20 animate-parallax-rise premium-animation" 
                          style={{ animationDelay: `${500 + index * 100}ms` }}
                        >
                            <div className="flex items-center">
                                <div className="w-10 h-10 bg-zinc-800 rounded-full flex items-center justify-center mr-4">
                                    <AiAvatarIcon className="w-6 h-6 text-zinc-400" />
                                </div>
                                <div>
                                    <p className="font-semibold">{call.personality.name}</p>
                                    <p className="text-sm text-zinc-400">{call.date.toLocaleDateString()}</p>
                                </div>
                            </div>
                            <p className="text-sm text-zinc-400">{Math.floor(call.duration / 60)}m {call.duration % 60}s</p>
                        </button>
                    )) : (
                       <p className="text-center text-zinc-500 py-4 animate-parallax-rise premium-animation" style={{ animationDelay: '500ms' }}>Your call history will appear here.</p>
                    )}
                </div>
            </section>
        </div>
    );
};

export default DashboardScreen;