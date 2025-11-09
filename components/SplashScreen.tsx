
import React from 'react';
import Logo from './Logo';

const SplashScreen: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center h-screen bg-black animate-fade-in">
        <div className="flex items-center justify-center mb-4">
            <Logo className="w-48 h-auto text-white" />
        </div>
        <p className="text-lg text-gray-400 tracking-widest animate-fade-in fade-in-delay-3">
            Talk. Learn. Master.
        </p>
    </div>
  );
};

export default SplashScreen;