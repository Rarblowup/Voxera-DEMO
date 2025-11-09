import React from 'react';

const PaymentProcessingScreen: React.FC = () => {
  // Prevent background scroll
  React.useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, []);
    
  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[60] flex flex-col items-center justify-center animate-fade-in text-center p-4">
      <div className="w-20 h-20 border-4 border-zinc-700 border-t-white rounded-full animate-spin mb-6"></div>
      <h1 className="text-3xl font-bold text-white mb-2">Processing Payment</h1>
      <p className="text-gray-400 max-w-xs">Please wait while we securely process your transaction. This won't take long.</p>
    </div>
  );
};

export default PaymentProcessingScreen;
