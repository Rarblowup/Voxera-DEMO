import React from 'react';

// Icons defined locally for this component
const XCircleIcon: React.FC = () => (
    <svg className="w-16 h-16 text-red-500 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

const CheckCircleIcon: React.FC = () => (
    <svg className="w-16 h-16 text-green-400 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

interface PaymentStatusModalProps {
  status: 'success' | 'failed';
  onClose: () => void;
}

const PaymentStatusModal: React.FC<PaymentStatusModalProps> = ({ status, onClose }) => {
  const isSuccess = status === 'success';

  const content = {
    success: {
      icon: <CheckCircleIcon />,
      title: 'Payment Successful!',
      message: 'Welcome to Voxera Pro. You now have unlimited access to all features.',
      buttonText: 'Get Started',
    },
    failed: {
      icon: <XCircleIcon />,
      title: 'Payment Failed',
      message: 'We were unable to process your payment. Please check your details and try again.',
      buttonText: 'Try Again',
    },
  };

  const details = isSuccess ? content.success : content.failed;

  // Prevent background scroll when modal is open
  React.useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, []);


  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-[60] flex items-center justify-center animate-fade-in p-4" onClick={onClose}>
      <div className="bg-zinc-900 border border-zinc-700 rounded-3xl w-full max-w-sm p-8 animate-slide-up text-center shadow-2xl shadow-black/50" onClick={e => e.stopPropagation()}>
        <div className="mb-4">{details.icon}</div>
        <h2 className="text-2xl font-bold mb-3 text-white">{details.title}</h2>
        <p className="text-zinc-400 mb-8">{details.message}</p>
        <button
          onClick={onClose}
          className={`w-full font-bold py-3 px-6 rounded-full transition-all duration-300 ${isSuccess ? 'bg-white text-black animate-pulse-glow' : 'bg-red-600 hover:bg-red-700 text-white'}`}
        >
          {details.buttonText}
        </button>
      </div>
    </div>
  );
};

export default PaymentStatusModal;
