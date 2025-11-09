import React, { useState } from 'react';
import { Personality } from '../types';
import { generatePersonalityFromIdea } from '../services/geminiService';

interface GuidedPersonalityCreatorProps {
  onSave: (personalityData: Omit<Personality, 'id'>) => void;
  onClose: () => void;
}

const LoadingSpinner = () => (
    <div className="flex flex-col items-center justify-center space-y-4">
        <div className="w-16 h-16 border-4 border-zinc-700 border-t-white rounded-full animate-spin"></div>
        <p className="text-zinc-400">Generating your AI persona...</p>
        <p className="text-xs text-zinc-500">This might take a moment.</p>
    </div>
);

const FormInput: React.FC<{
    label: string;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}> = ({ label, value, onChange }) => (
    <div className="w-full">
        <label className="block text-zinc-400 text-sm font-bold mb-2">{label}</label>
        <input
            type="text"
            value={value}
            onChange={onChange}
            className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-xl focus:outline-none focus:border-zinc-500 transition-colors duration-300"
        />
    </div>
);

// FIX: Add 'placeholder' to the component's props to allow it to be passed to the textarea element.
const FormTextarea: React.FC<{
    label: string;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
    rows?: number;
    placeholder?: string;
}> = ({ label, value, onChange, rows = 8, placeholder }) => (
    <div className="w-full">
        <label className="block text-zinc-400 text-sm font-bold mb-2">{label}</label>
        <textarea
            value={value}
            onChange={onChange}
            rows={rows}
            placeholder={placeholder}
            className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-xl focus:outline-none focus:border-zinc-500 transition-colors duration-300 resize-none"
        />
    </div>
);

const GuidedPersonalityCreator: React.FC<GuidedPersonalityCreatorProps> = ({ onSave, onClose }) => {
    const [step, setStep] = useState<'idea' | 'loading' | 'review'>('idea');
    const [idea, setIdea] = useState('');
    const [generatedPersona, setGeneratedPersona] = useState<Omit<Personality, 'id'>>({ name: '', description: '', systemPrompt: '' });

    const handleGenerate = async () => {
        if (!idea.trim()) {
            alert('Please enter an idea for your persona.');
            return;
        }
        setStep('loading');
        const result = await generatePersonalityFromIdea(idea);
        if (result) {
            setGeneratedPersona(result);
            setStep('review');
        } else {
            alert('Could not generate a persona. Please try again with a different idea.');
            setStep('idea');
        }
    };

    const handleSave = () => {
        if (!generatedPersona.name.trim() || !generatedPersona.description.trim() || !generatedPersona.systemPrompt.trim()) {
            alert('All fields must be filled out before saving.');
            return;
        }
        onSave(generatedPersona);
    };
    
    const handleUpdateField = (field: keyof Omit<Personality, 'id'>, value: string) => {
        setGeneratedPersona(prev => ({ ...prev, [field]: value }));
    };

    return (
        <div className="fixed inset-0 bg-black z-50 flex flex-col p-6 animate-fade-in">
            <header className="flex justify-between items-center mb-8 flex-shrink-0">
                <h1 className="text-3xl font-bold">Create New Persona</h1>
                <button onClick={onClose} className="text-zinc-500 hover:text-white text-3xl">&times;</button>
            </header>

            <main className="flex-grow flex flex-col justify-center items-center">
                {step === 'idea' && (
                    <div className="w-full max-w-lg text-center animate-parallax-rise space-y-6">
                        <h2 className="text-xl text-zinc-300">Describe the persona you want to practice with.</h2>
                        <FormTextarea
                            label="Your Idea"
                            placeholder="e.g., A car salesman trying to upsell me on features I don't need."
                            value={idea}
                            onChange={(e) => setIdea(e.target.value)}
                            rows={4}
                        />
                        <button onClick={handleGenerate} className="w-full bg-white text-black font-bold py-4 px-6 rounded-full animate-pulse-glow">
                            ✨ Generate with AI
                        </button>
                    </div>
                )}
                {step === 'loading' && <LoadingSpinner />}
                {step === 'review' && (
                    <div className="w-full max-w-lg space-y-6 animate-parallax-rise overflow-y-auto pr-2 -mr-2">
                        <p className="text-center text-zinc-400 -mt-4 mb-4">Here's what the AI created. Feel free to edit it.</p>
                        <FormInput
                            label="Persona Name"
                            value={generatedPersona.name}
                            onChange={(e) => handleUpdateField('name', e.target.value)}
                        />
                        <FormInput
                            label="Short Description"
                            value={generatedPersona.description}
                            onChange={(e) => handleUpdateField('description', e.target.value)}
                        />
                        <FormTextarea
                            label="AI Instructions (System Prompt)"
                            value={generatedPersona.systemPrompt}
                            onChange={(e) => handleUpdateField('systemPrompt', e.target.value)}
                            rows={10}
                        />
                    </div>
                )}
            </main>

            {step === 'review' && (
                <footer className="flex-shrink-0 pt-6 animate-parallax-rise">
                    <div className="flex gap-4">
                        <button onClick={() => setStep('idea')} className="w-full bg-zinc-800 hover:bg-zinc-700 text-white font-bold py-4 px-6 rounded-full transition-all">
                            Try Again
                        </button>
                        <button onClick={handleSave} className="w-full bg-white text-black font-bold py-4 px-6 rounded-full animate-pulse-glow">
                            Save Personality
                        </button>
                    </div>
                </footer>
            )}
        </div>
    );
};

export default GuidedPersonalityCreator;