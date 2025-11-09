import React, { useState, useCallback, useEffect, useRef } from 'react';
import { CalculatorHistoryEntry } from '../types';
import UnitConverterScreen from './UnitConverterScreen';

// --- HELPER FUNCTIONS ---
const UNLOCK_CODE = '51391522640--1';

// A simple parser and evaluator for math expressions (respects PEMDAS)
const evaluateExpression = (expr: string): number => {
    // Replace iPhone-style percentage calculations
    const percentRegex = /(\d*\.?\d+)([\+\-\*\/])(\d*\.?\d+)%/;
    let tempExpr = expr;
    while(percentRegex.test(tempExpr)) {
        tempExpr = tempExpr.replace(percentRegex, (match, g1, op, g2) => {
            if (op === '+' || op === '-') return `${g1}${op}(${g1}*${g2}/100)`;
            return `${g1}${op}(${g2}/100)`;
        });
    }
    // simple percentage e.g. 50% = 0.5
    tempExpr = tempExpr.replace(/(\d*\.?\d+)%/g, '($1/100)');

    // Sanitize and evaluate
    const finalExpr = tempExpr
        .replace(/[^-()\d/*+.]/g, '') // Basic sanitization
        .replace(/--/g, '+');

    try {
        const result = new Function(`return ${finalExpr}`)();
        if (typeof result !== 'number' || !isFinite(result)) {
            throw new Error("Invalid result");
        }
        return result;
    } catch {
        throw new Error("Error");
    }
};

// --- SUB-COMPONENTS ---

const CalcButton: React.FC<{
  label: string;
  onClick: (label: string) => void;
  className?: string;
  variant?: 'dark' | 'light' | 'orange';
  wide?: boolean;
}> = ({ label, onClick, className = '', variant = 'dark', wide = false }) => {
  const baseClasses = `calc-button ios-button text-3xl md:text-4xl focus:outline-none h-full w-full`;
  const sizeClasses = wide ? 'col-span-2' : 'col-span-1';
  
  const variantClasses = {
    dark: 'ios-variant-dark',
    light: 'ios-variant-light',
    orange: 'ios-variant-orange',
  };

  return (
    <div className={sizeClasses}>
        <button onClick={() => onClick(label)} className={`${baseClasses} ${variantClasses[variant]} ${className}`}>
        {label}
        </button>
    </div>
  );
};

const ScientificButton: React.FC<{ label: string; onClick: (label: string) => void; className?: string }> = (props) => (
    <CalcButton {...props} variant="dark" className={`text-xl md:text-2xl ${props.className}`} />
);

const HistoryPanel: React.FC<{
    history: CalculatorHistoryEntry[];
    onSelect: (value: string) => void;
    onClose: () => void;
}> = ({ history, onSelect, onClose }) => (
    <div className="absolute inset-0 bg-black/50 backdrop-blur-sm z-20" onClick={onClose}>
        <div 
            className="absolute bottom-0 left-0 right-0 h-2/5 bg-zinc-900 border-t border-zinc-700 shadow-lg p-4 flex flex-col animate-slide-up"
            onClick={e => e.stopPropagation()}
        >
            <h3 className="text-lg font-bold text-center text-zinc-400 mb-4">History</h3>
            <div className="flex-grow overflow-y-auto">
                {history.length === 0 ? (
                    <p className="text-center text-zinc-500 mt-8">No history yet.</p>
                ) : (
                    <ul className="space-y-2 text-right">
                        {history.map((item, index) => (
                            <li key={index} className="text-zinc-300">
                                <span className="text-zinc-500 block text-sm">{item.expression}=</span>
                                <button onClick={() => onSelect(item.result)} className="text-2xl hover:text-white">
                                    {item.result}
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    </div>
);

// --- MAIN COMPONENT ---

interface CalculatorScreenProps {
  onUnlock: () => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  history: CalculatorHistoryEntry[];
  onHistoryChange: (entry: CalculatorHistoryEntry) => void;
  onPanicExit: () => void;
}

const CalculatorScreen: React.FC<CalculatorScreenProps> = ({ 
    onUnlock, theme, onToggleTheme, soundEnabled, hapticsEnabled, history, onHistoryChange, onPanicExit 
}) => {
    const [displayValue, setDisplayValue] = useState('0');
    const [expression, setExpression] = useState('');
    const [secondaryDisplay, setSecondaryDisplay] = useState('');
    const [unlockSequence, setUnlockSequence] = useState('');
    const [fontSize, setFontSize] = useState('6rem');
    const [memory, setMemory] = useState<number | null>(null);
    const [isDeg, setIsDeg] = useState(true);
    const [is2nd, setIs2nd] = useState(false);
    const [justEvaluated, setJustEvaluated] = useState(false);
    
    const [showHistory, setShowHistory] = useState(false);
    const [showConverter, setShowConverter] = useState(false);

    const touchStartRef = useRef({ x: 0, y: 0, time: 0 });

    // --- Shake to Clear ---
    useEffect(() => {
        const SHAKE_THRESHOLD = 25;
        const lastAcceleration = { x: 0, y: 0, z: 0 };
        let lastShakeTime = 0;

        const handleShake = (event: DeviceMotionEvent) => {
            const { acceleration } = event;
            if (!acceleration) return;

            const currentTime = new Date().getTime();
            if ((currentTime - lastShakeTime) > 500) {
                const { x, y, z } = acceleration;
                const deltaX = Math.abs((x || 0) - lastAcceleration.x);
                const deltaY = Math.abs((y || 0) - lastAcceleration.y);
                const deltaZ = Math.abs((z || 0) - lastAcceleration.z);
                const shakeForce = Math.sqrt(deltaX*deltaX + deltaY*deltaY + deltaZ*deltaZ);

                if (shakeForce > SHAKE_THRESHOLD) {
                    lastShakeTime = currentTime;
                    handleButtonPress('AC');
                }
                lastAcceleration.x = x || 0;
                lastAcceleration.y = y || 0;
                lastAcceleration.z = z || 0;
            }
        };
        window.addEventListener('devicemotion', handleShake);
        return () => window.removeEventListener('devicemotion', handleShake);
    }, [/* handleButtonPress is memoized */]);

    // --- Dynamic Font Sizing ---
    useEffect(() => {
        const len = displayValue.replace(/,/g, '').length;
        if (len > 15) setFontSize('3rem');
        else if (len > 11) setFontSize('4rem');
        else if (len > 8) setFontSize('5rem');
        else setFontSize('6rem');
    }, [displayValue]);
    
    // Format display value with commas
    const formattedDisplay = (val: string) => {
        if (val.includes('Error')) return val;
        if (val.endsWith('.') || val.includes('e')) return val;
        const [integer, decimal] = val.split('.');
        const formattedInteger = integer ? new Intl.NumberFormat().format(BigInt(integer.replace(/,/g, ''))) : '0';
        return decimal !== undefined ? `${formattedInteger}.${decimal}` : formattedInteger;
    };

    const playFeedback = useCallback(() => {
        if (hapticsEnabled && navigator.vibrate) navigator.vibrate(10);
        if (soundEnabled) { /* ... sound logic ... */ }
    }, [soundEnabled, hapticsEnabled]);

    const handleButtonPress = useCallback((btn: string) => {
        playFeedback();
        setUnlockSequence(prev => prev + btn);

        const currentDisplayNum = parseFloat(displayValue.replace(/,/g, ''));
        const lastCharIsOperator = /[+\-×÷]$/.test(expression);

        const handleNumber = (numStr: string) => {
            if (justEvaluated || displayValue === '0' || displayValue.includes('Error')) {
                setDisplayValue(numStr);
                setJustEvaluated(false);
            } else {
                setDisplayValue(prev => prev.replace(/,/g, '') + numStr);
            }
        };

        const handleOperator = (opStr: string) => {
            const opSymbol = opStr === '*' ? '×' : opStr === '/' ? '÷' : opStr;
            if (justEvaluated) {
                setExpression(displayValue + opStr);
                setSecondaryDisplay(formattedDisplay(displayValue) + ` ${opSymbol} `);
            } else if (lastCharIsOperator) {
                setExpression(prev => prev.slice(0, -1) + opStr);
                setSecondaryDisplay(prev => prev.slice(0, -3) + ` ${opSymbol} `);
            } else {
                setExpression(prev => `(${prev}${displayValue})${opStr}`);
                setSecondaryDisplay(prev => prev + formattedDisplay(displayValue) + ` ${opSymbol} `);
            }
            setDisplayValue('0');
            setJustEvaluated(false);
        };
        
        const handleEquals = () => {
             if (unlockSequence === UNLOCK_CODE) {
                onUnlock();
                return;
            }
            try {
                const fullExpression = expression + displayValue.replace(/,/g, '');
                const result = evaluateExpression(fullExpression);
                const resultString = String(parseFloat(result.toPrecision(15)));
                onHistoryChange({ expression: secondaryDisplay + formattedDisplay(displayValue), result: resultString });
                
                setDisplayValue(resultString);
                setSecondaryDisplay('');
                setExpression('');
                setJustEvaluated(true);
            } catch (error: any) {
                setDisplayValue('Error');
                setExpression('');
                setSecondaryDisplay('');
            }
            setUnlockSequence('');
        };
        
        const handleUnaryOperation = (op: (n: number) => number) => {
            const result = op(currentDisplayNum);
            setDisplayValue(String(parseFloat(result.toPrecision(15))));
        };

        if (!isNaN(Number(btn))) {
            handleNumber(btn);
        } else {
            switch (btn) {
                case '.':
                    if (!displayValue.includes('.')) setDisplayValue(prev => prev + '.');
                    break;
                case 'AC':
                    setDisplayValue('0');
                    setExpression('');
                    setSecondaryDisplay('');
                    setUnlockSequence('');
                    setJustEvaluated(false);
                    break;
                case '+':
                case '-':
                    handleOperator(btn);
                    break;
                case '×': handleOperator('*'); break;
                case '÷': handleOperator('/'); break;
                case '=': handleEquals(); break;
                case '%': handleUnaryOperation(n => n / 100); break;
                case '+/-': handleUnaryOperation(n => n * -1); break;
                case 'x²': handleUnaryOperation(n => n * n); break;
                case 'x³': handleUnaryOperation(n => n * n * n); break;
                case '√x': handleUnaryOperation(n => Math.sqrt(n)); break;
                case 'sin': handleUnaryOperation(n => Math.sin(isDeg ? n * Math.PI / 180 : n)); break;
                case 'cos': handleUnaryOperation(n => Math.cos(isDeg ? n * Math.PI / 180 : n)); break;
                case 'tan': handleUnaryOperation(n => Math.tan(isDeg ? n * Math.PI / 180 : n)); break;
                case 'ln': handleUnaryOperation(n => Math.log(n)); break;
                case 'log₁₀': handleUnaryOperation(n => Math.log10(n)); break;
                case 'π': setDisplayValue(String(Math.PI)); setJustEvaluated(true); break;
                case 'e': setDisplayValue(String(Math.E)); setJustEvaluated(true); break;
                case 'mc': setMemory(null); break;
                case 'm+': setMemory(m => (m || 0) + currentDisplayNum); break;
                case 'm-': setMemory(m => (m || 0) - currentDisplayNum); break;
                case 'mr': if (memory !== null) setDisplayValue(String(memory)); break;
                case 'Rad': case 'Deg': setIsDeg(!isDeg); break;
                case '2nd': setIs2nd(!is2nd); break;
                default: playFeedback(); break;
            }
        }
    }, [displayValue, expression, unlockSequence, onUnlock, onHistoryChange, justEvaluated, isDeg, memory, hapticsEnabled, soundEnabled, secondaryDisplay, playFeedback]);

    const handleHistorySelect = (value: string) => {
        setDisplayValue(value);
        setShowHistory(false);
        setJustEvaluated(true);
    };

    const handleTouchStart = (e: React.TouchEvent) => {
        touchStartRef.current = {
            x: e.touches[0].clientX,
            y: e.touches[0].clientY,
            time: Date.now(),
        };
    };

    const handleTouchEnd = (e: React.TouchEvent) => {
        const touchEnd = e.changedTouches[0];
        const deltaX = touchEnd.clientX - touchStartRef.current.x;
        const deltaY = touchEnd.clientY - touchStartRef.current.y;
        const deltaTime = Date.now() - touchStartRef.current.time;

        if (deltaTime < 500) { // Gesture duration threshold
            if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 50) { // Horizontal swipe
                if (deltaX < 0) { // Swipe Left
                    setDisplayValue(prev => prev.length > 1 ? prev.slice(0, -1) : '0');
                } else { // Swipe Right
                    setShowHistory(true);
                }
            } else if (Math.abs(deltaY) > Math.abs(deltaX) && deltaY < -50) { // Swipe Up
                setShowConverter(true);
            }
        } else if (deltaTime > 500 && Math.abs(deltaX) < 10 && Math.abs(deltaY) < 10) { // Long Press
            onToggleTheme();
        }
    };
    
    const PortraitGrid = () => (
      <div className="grid grid-cols-4 gap-3 h-full">
        <CalcButton label="AC" onClick={handleButtonPress} variant="light" />
        <CalcButton label="+/-" onClick={handleButtonPress} variant="light" />
        <CalcButton label="%" onClick={handleButtonPress} variant="light" />
        <CalcButton label="÷" onClick={handleButtonPress} variant="orange" />
        <CalcButton label="7" onClick={handleButtonPress} />
        <CalcButton label="8" onClick={handleButtonPress} />
        <CalcButton label="9" onClick={handleButtonPress} />
        <CalcButton label="×" onClick={handleButtonPress} variant="orange" />
        <CalcButton label="4" onClick={handleButtonPress} />
        <CalcButton label="5" onClick={handleButtonPress} />
        <CalcButton label="6" onClick={handleButtonPress} />
        <CalcButton label="-" onClick={handleButtonPress} variant="orange" />
        <CalcButton label="1" onClick={handleButtonPress} />
        <CalcButton label="2" onClick={handleButtonPress} />
        <CalcButton label="3" onClick={handleButtonPress} />
        <CalcButton label="+" onClick={handleButtonPress} variant="orange" />
        <CalcButton label="0" onClick={handleButtonPress} wide />
        <CalcButton label="." onClick={handleButtonPress} />
        <CalcButton label="=" onClick={handleButtonPress} variant="orange" />
      </div>
    );
    
    const LandscapeGrid = () => (
        <div className="grid grid-cols-10 grid-rows-5 gap-2 h-full">
            <ScientificButton label="(" onClick={handleButtonPress} />
            <ScientificButton label=")" onClick={handleButtonPress} />
            <ScientificButton label="mc" onClick={handleButtonPress} />
            <ScientificButton label="m+" onClick={handleButtonPress} />
            <ScientificButton label="m-" onClick={handleButtonPress} />
            <ScientificButton label="mr" onClick={handleButtonPress} />
            <CalcButton label="AC" onClick={handleButtonPress} variant="light" />
            <CalcButton label="+/-" onClick={handleButtonPress} variant="light" />
            <CalcButton label="%" onClick={handleButtonPress} variant="light" />
            <CalcButton label="÷" onClick={handleButtonPress} variant="orange" />

            <ScientificButton label="2nd" onClick={handleButtonPress} />
            <ScientificButton label="x²" onClick={handleButtonPress} />
            <ScientificButton label="x³" onClick={handleButtonPress} />
            <ScientificButton label="xʸ" onClick={handleButtonPress} />
            <ScientificButton label="eˣ" onClick={handleButtonPress} />
            <ScientificButton label="10ˣ" onClick={handleButtonPress} />
            <CalcButton label="7" onClick={handleButtonPress} />
            <CalcButton label="8" onClick={handleButtonPress} />
            <CalcButton label="9" onClick={handleButtonPress} />
            <CalcButton label="×" onClick={handleButtonPress} variant="orange" />

            <ScientificButton label="1/x" onClick={handleButtonPress} />
            <ScientificButton label="√x" onClick={handleButtonPress} />
            <ScientificButton label="∛x" onClick={handleButtonPress} />
            <ScientificButton label="y√x" onClick={handleButtonPress} />
            <ScientificButton label="ln" onClick={handleButtonPress} />
            <ScientificButton label="log₁₀" onClick={handleButtonPress} />
            <CalcButton label="4" onClick={handleButtonPress} />
            <CalcButton label="5" onClick={handleButtonPress} />
            <CalcButton label="6" onClick={handleButtonPress} />
            <CalcButton label="-" onClick={handleButtonPress} variant="orange" />

            <ScientificButton label="x!" onClick={handleButtonPress} />
            <ScientificButton label="sin" onClick={handleButtonPress} />
            <ScientificButton label="cos" onClick={handleButtonPress} />
            <ScientificButton label="tan" onClick={handleButtonPress} />
            <ScientificButton label="e" onClick={handleButtonPress} />
            <ScientificButton label="EE" onClick={handleButtonPress} />
            <CalcButton label="1" onClick={handleButtonPress} />
            <CalcButton label="2" onClick={handleButtonPress} />
            <CalcButton label="3" onClick={handleButtonPress} />
            <CalcButton label="+" onClick={handleButtonPress} variant="orange" />

            <ScientificButton label={isDeg ? "Rad" : "Deg"} onClick={handleButtonPress} />
            <ScientificButton label="sinh" onClick={handleButtonPress} />
            <ScientificButton label="cosh" onClick={handleButtonPress} />
            <ScientificButton label="tanh" onClick={handleButtonPress} />
            <ScientificButton label="π" onClick={handleButtonPress} />
            <ScientificButton label="Rand" onClick={handleButtonPress} />
            <CalcButton label="0" onClick={handleButtonPress} wide/>
            <CalcButton label="." onClick={handleButtonPress} />
            <CalcButton label="=" onClick={handleButtonPress} variant="orange" />
        </div>
    );

  return (
    <div className={`h-full w-full flex flex-col transition-colors duration-300 bg-[var(--ios-bg)] ${theme === 'light' ? 'light-theme' : ''} relative overflow-hidden`}>
        {showHistory && <HistoryPanel history={history} onSelect={handleHistorySelect} onClose={() => setShowHistory(false)} />}
        {showConverter && <UnitConverterScreen onClose={() => setShowConverter(false)} />}
        
        <div onDoubleClick={onPanicExit} className="absolute top-0 left-0 h-10 w-10 z-50" />
        
        <div 
            className="flex flex-col justify-end items-end px-6 flex-grow basis-2/5"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
        >
             <div className="text-right text-3xl text-gray-500 font-light break-all w-full h-12 transition-opacity duration-300">
                {secondaryDisplay}
             </div>
             <h1 
                className="font-light text-right break-all w-full transition-all duration-200" 
                style={{lineHeight: 1, fontSize: fontSize}}
             >
                {formattedDisplay(displayValue)}
             </h1>
        </div>
        
        <div className="flex-grow basis-3/5 p-3 pb-6">
            <div className="landscape:hidden h-full">
                <PortraitGrid />
            </div>
            <div className="hidden landscape:block h-full">
                <LandscapeGrid />
            </div>
        </div>
    </div>
  );
};

export default CalculatorScreen;