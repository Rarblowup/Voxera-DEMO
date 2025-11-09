
import React, { useState, useMemo } from 'react';
import { LANGUAGES } from '../languages';

interface LanguageSelectorModalProps {
  isOpen: boolean;
  currentLanguage: string;
  onClose: () => void;
  onSelect: (language: string) => void;
}

const SearchIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
    </svg>
);

const LanguageSelectorModal: React.FC<LanguageSelectorModalProps> = ({ isOpen, currentLanguage, onClose, onSelect }) => {
    const [searchTerm, setSearchTerm] = useState('');

    const filteredLanguages = useMemo(() =>
        LANGUAGES.filter(lang =>
            lang.toLowerCase().includes(searchTerm.toLowerCase())
        ), [searchTerm]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black z-50 flex flex-col p-6 animate-fade-in">
            <header className="flex justify-between items-center mb-6 flex-shrink-0 animate-parallax-rise">
                <h1 className="text-3xl font-bold">Select Language</h1>
                <button onClick={onClose} className="text-zinc-500 hover:text-white text-3xl">&times;</button>
            </header>

            <div className="mb-6 flex-shrink-0 animate-parallax-rise" style={{ animationDelay: '100ms' }}>
                <div className="relative flex items-center text-zinc-400 focus-within:text-white transition-colors duration-300 input-glow-focus rounded-xl">
                    <div className="absolute left-4">
                        <SearchIcon className="w-5 h-5" />
                    </div>
                    <input
                        type="text"
                        placeholder="Search languages..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        autoFocus
                        className="w-full pl-12 pr-4 py-3 bg-zinc-900 border border-zinc-700 rounded-xl focus:outline-none focus:border-zinc-500 transition-colors duration-300"
                    />
                </div>
            </div>

            <main className="flex-grow overflow-y-auto pr-2 -mr-2 animate-parallax-rise" style={{ animationDelay: '200ms' }}>
                <ul className="space-y-1">
                    {filteredLanguages.map(lang => (
                        <li key={lang}>
                            <button
                                onClick={() => onSelect(lang)}
                                className={`w-full text-left px-4 py-3 rounded-lg transition-colors duration-200 text-lg ${
                                    currentLanguage === lang
                                        ? 'bg-white/10 text-white font-semibold'
                                        : 'text-zinc-300 hover:bg-zinc-800'
                                }`}
                            >
                                {lang}
                            </button>
                        </li>
                    ))}
                    {filteredLanguages.length === 0 && (
                        <p className="text-center text-zinc-500 py-8">No languages found.</p>
                    )}
                </ul>
            </main>
        </div>
    );
};

export default LanguageSelectorModal;
