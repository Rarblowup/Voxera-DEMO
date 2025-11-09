
import React from 'react';
import { CallSummary } from '../types';
import ScoreBar from './ScoreBar';
import { AiAvatarIcon } from './icons';

interface CallDetailModalProps {
  call: CallSummary;
  onClose: () => void;
}

const CallDetailModal: React.FC<CallDetailModalProps> = ({ call, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center animate-backdrop-fade-in p-4" onClick={onClose}>
      <div className="bg-zinc-900 border border-zinc-700 rounded-3xl w-full max-w-sm p-6 animate-modal-slide-up max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-4 flex-shrink-0">
          <h2 className="text-xl font-bold">Call Details</h2>
          <button onClick={onClose} className="text-zinc-500 hover:text-white text-3xl leading-none font-light w-8 h-8 flex items-center justify-center">&times;</button>
        </div>
        
        <div className="overflow-y-auto pr-2 -mr-2">
            {/* Header info */}
            <div className="flex items-center mb-6">
                 <div className="w-12 h-12 bg-zinc-800 rounded-full flex items-center justify-center mr-4 flex-shrink-0">
                    <AiAvatarIcon className="w-7 h-7 text-zinc-400" />
                </div>
                <div>
                    <p className="font-bold text-lg">{call.personality.name}</p>
                    <p className="text-sm text-zinc-400">
                        {call.date.toLocaleString()} &bull; {Math.floor(call.duration / 60)}m {call.duration % 60}s
                    </p>
                </div>
            </div>

            {/* Feedback Scores */}
            <div className="space-y-4 mb-6">
                {/* FIX: Cast feedback scores to Number for the ScoreBar component. */}
                <ScoreBar label="Confidence" score={Number(call.feedback.confidence)} delay={100} />
                <ScoreBar label="Clarity" score={Number(call.feedback.clarity)} delay={200} />
                <ScoreBar label="Emotional Stability" score={Number(call.feedback.emotionalStability)} delay={300} />
            </div>

            {/* AI Summary */}
            <div className="text-left bg-gray-800/50 p-4 rounded-lg mb-6">
                <h3 className="font-bold text-white mb-2">AI Summary</h3>
                <p className="text-zinc-300 text-sm">{call.feedback.summary}</p>
            </div>

            {/* Transcript */}
            {call.transcript && call.transcript.length > 0 && (
              <div>
                  <h3 className="font-bold text-white mb-3">Transcript</h3>
                  <div className="space-y-4 text-sm max-h-48 overflow-y-auto bg-zinc-800/50 p-4 rounded-lg">
                      {call.transcript.map((entry, index) => (
                          <div key={index} className={`flex ${entry.speaker === 'user' ? 'justify-end' : 'justify-start'}`}>
                              <div className={`p-3 rounded-xl max-w-[85%] ${entry.speaker === 'user' ? 'bg-white/10 text-white rounded-br-none transcript-bubble-user' : 'bg-zinc-700 text-zinc-200 rounded-bl-none transcript-bubble-ai'}`}>
                                  <p>{entry.text}</p>
                              </div>
                          </div>
                      ))}
                  </div>
              </div>
            )}
        </div>
        
        <div className="mt-6 flex-shrink-0">
          <button onClick={onClose} className="w-full bg-zinc-700 hover:bg-zinc-600 text-white font-bold py-3 px-6 rounded-full transition-all">
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default CallDetailModal;
