
import React from 'react';
import { CallFeedback } from '../types';
import ScoreBar from './ScoreBar';

interface FeedbackScreenProps {
  feedback: CallFeedback | null;
  onGoToDashboard: () => void;
  onUpgrade: () => void;
  isFirstCall: boolean;
  subscriptionStatus: 'free' | 'pro';
  isDemoFeedback?: boolean;
}

const FeedbackScreen: React.FC<FeedbackScreenProps> = ({ feedback, onGoToDashboard, onUpgrade, isFirstCall, subscriptionStatus, isDemoFeedback }) => {
  const isPro = subscriptionStatus === 'pro';
    
  if (!feedback) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center p-6 bg-black animate-fade-in text-center">
        <div className="w-20 h-20 border-4 border-zinc-700 border-t-white rounded-full animate-spin mb-6"></div>
        <h1 className="text-3xl font-bold text-white mb-2">Analyzing Performance</h1>
        <p className="text-gray-400 max-w-xs">Our AI is reviewing your conversation to provide detailed feedback. This may take a moment.</p>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen flex flex-col items-center justify-center p-6 bg-black animate-fade-in">
        <div className="w-full max-w-md bg-gray-900/50 border border-gray-700 rounded-3xl p-8 text-center shadow-2xl shadow-gray-900/50">
            <h1 className="text-4xl font-bold text-white mb-2 animate-fade-in">{isDemoFeedback ? 'Demo Summary' : 'Call Summary'}</h1>
            <p className="text-gray-400 mb-8 animate-fade-in fade-in-delay-1">{isDemoFeedback ? 'This is a sample of our Pro analysis.' : 'Here\'s how you performed.'}</p>

            <div className="space-y-6 mb-8 animate-fade-in fade-in-delay-2">
                <ScoreBar label="Confidence" score={feedback.confidence} delay={200} />
                <ScoreBar label="Clarity" score={feedback.clarity} delay={400} />
                <ScoreBar label="Emotional Stability" score={feedback.emotionalStability} delay={600} />
            </div>

            <div className="text-left bg-gray-800/50 p-4 rounded-lg mb-8 animate-fade-in fade-in-delay-3">
                <h3 className="font-bold text-white mb-2">AI Summary</h3>
                <p className="text-gray-300">{feedback.summary}</p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4 animate-fade-in fade-in-delay-4">
                <button 
                    onClick={onGoToDashboard}
                    className="w-full bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-6 rounded-full transition-all"
                >
                    Go to Dashboard
                </button>
                {subscriptionStatus === 'free' && (
                    <button 
                        onClick={onUpgrade}
                        className="w-full bg-white text-black font-bold py-3 px-6 rounded-full animate-pulse-glow"
                    >
                        {isDemoFeedback ? 'Unlock Real AI Calls – Upgrade to Pro' : 'Upgrade to Pro'}
                    </button>
                )}
            </div>
        </div>
    </div>
  );
};

export default FeedbackScreen;