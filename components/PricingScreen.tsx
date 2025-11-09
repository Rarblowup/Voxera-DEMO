import React, { useState } from 'react';

interface PricingScreenProps {
  onSubscribe: () => void;
  onClose?: () => void;
  isModal?: boolean;
}

const CheckIcon: React.FC = () => (
    <svg className="w-5 h-5 mr-3 text-zinc-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
);

const PlanCard: React.FC<{
    title: string;
    price: string;
    period: string;
    billingInfo: string;
    features: string[];
    onSubscribe: () => void;
    buttonText: string;
}> = ({ title, price, period, billingInfo, features, onSubscribe, buttonText }) => (
    <div className="w-full max-w-sm rounded-3xl p-8 bg-[#1C1C1E] border border-zinc-800 shadow-2xl shadow-black/50 flex flex-col">
        <h3 className="text-xl font-semibold text-zinc-300 mb-2">{title}</h3>
        <p className="text-6xl font-bold text-white mb-1">
            {price}
            <span className="text-2xl font-medium text-zinc-400">/{period}</span>
        </p>
        <p className="text-zinc-500 mb-8 h-5">{billingInfo}</p>
        <ul className="space-y-4 text-left mb-10 flex-grow">
            {features.map((feature, i) => (
                <li key={i} className="flex items-center text-zinc-200">
                    <CheckIcon /> 
                    <span>{feature}</span>
                </li>
            ))}
        </ul>
        <button 
            onClick={onSubscribe}
            className="w-full font-bold py-4 px-6 rounded-xl text-lg transition-colors duration-300 bg-zinc-700 hover:bg-zinc-600 text-white active:bg-zinc-500"
        >
            {buttonText}
        </button>
    </div>
);

const PricingScreen: React.FC<PricingScreenProps> = ({ onSubscribe, onClose, isModal }) => {
    const [planType, setPlanType] = useState<'yearly' | 'monthly'>('yearly');
    
    const monthlyPrice = 30;
    const yearlyMonthlyPrice = 18;
    const yearlyPriceAnnual = yearlyMonthlyPrice * 12;
    const annualSavings = (monthlyPrice * 12) - yearlyPriceAnnual;

    const content = (
        <div className="w-full max-w-lg flex flex-col items-center animate-parallax-rise">
            <header className="text-center mb-10 max-w-2xl">
                <h1 className="text-5xl font-extrabold text-white mb-3">
                    Unlock Your Potential
                </h1>
                <p className="text-zinc-400 text-lg">
                    Choose a plan to gain unlimited access to all AI coaches and features.
                </p>
            </header>

            <div className="mb-10 p-1 bg-black rounded-full flex items-center border border-zinc-800">
                <button 
                    onClick={() => setPlanType('monthly')}
                    className={`px-8 py-2 rounded-full text-sm font-semibold transition-all duration-300 ${planType === 'monthly' ? 'bg-zinc-700 text-white shadow-md' : 'text-zinc-400'}`}
                >
                    Monthly
                </button>
                <button 
                    onClick={() => setPlanType('yearly')}
                    className={`px-8 py-2 rounded-full text-sm font-semibold transition-all duration-300 relative ${planType === 'yearly' ? 'bg-zinc-700 text-white shadow-md' : 'text-zinc-400'}`}
                >
                    Yearly
                     <span className="absolute -top-2 -right-2 bg-white text-black text-xs font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">Save</span>
                </button>
            </div>

            <main className="flex justify-center w-full h-[520px] relative">
                <div className={`transition-opacity duration-500 ease-in-out absolute inset-0 ${planType === 'yearly' ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
                    <PlanCard 
                        title="Yearly Plan"
                        price={`$${yearlyMonthlyPrice}`}
                        period="month"
                        billingInfo={`Billed annually at $${yearlyPriceAnnual}`}
                        features={[
                            'Everything in Monthly',
                            `Save $${annualSavings} per year`,
                            'Bonus: Personality Creator',
                            'Faster response latency',
                        ]}
                        onSubscribe={onSubscribe}
                        buttonText="Get Yearly Plan"
                    />
                </div>
                <div className={`transition-opacity duration-500 ease-in-out absolute inset-0 ${planType === 'monthly' ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
                     <PlanCard 
                        title="Monthly Plan"
                        price={`$${monthlyPrice}`}
                        period="month"
                        billingInfo="Billed monthly, cancel anytime"
                        features={[
                           'Unlimited AI calls (15 min)',
                           '10+ AI personalities',
                           'Live feedback dashboard',
                           'Replay & transcript save',
                        ]}
                        onSubscribe={onSubscribe}
                        buttonText="Choose Monthly"
                    />
                </div>
            </main>
        </div>
    );

    if (isModal) {
        return (
            <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center animate-fade-in p-4" onClick={onClose}>
                <div className="relative" onClick={e => e.stopPropagation()}>
                    {onClose && (
                        <button onClick={onClose} className="absolute -top-3 -right-3 text-zinc-400 bg-zinc-800 hover:bg-zinc-700 hover:text-white rounded-full w-10 h-10 flex items-center justify-center text-3xl leading-none font-light z-10 transition-all">&times;</button>
                    )}
                    {content}
                </div>
            </div>
        );
    }

    return (
        <div className="h-screen w-screen flex flex-col items-center justify-center p-4 bg-black animate-fade-in">
            {content}
        </div>
    );
};

export default PricingScreen;
