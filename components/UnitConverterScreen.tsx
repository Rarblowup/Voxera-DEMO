import React, { useState, useMemo, useEffect, useCallback } from 'react';

const unitConversions = {
  Length: {
    Meters: 1,
    Kilometers: 1000,
    Centimeters: 0.01,
    Inches: 0.0254,
    Feet: 0.3048,
    Miles: 1609.34,
  },
  Volume: {
    Liters: 1,
    'Gallons (US)': 3.78541,
    Milliliters: 0.001,
  },
  Weight: {
    Kilograms: 1,
    Grams: 0.001,
    Pounds: 0.453592,
    Ounces: 0.0283495,
  },
  Temperature: {
    Celsius: { toBase: (c: number) => c, fromBase: (c: number) => c },
    Fahrenheit: { toBase: (f: number) => (f - 32) * 5/9, fromBase: (c: number) => (c * 9/5) + 32 },
    Kelvin: { toBase: (k: number) => k - 273.15, fromBase: (c: number) => c + 273.15 },
  },
  Time: {
    Seconds: 1,
    Minutes: 60,
    Hours: 3600,
    Days: 86400,
  },
  Currency: {
      'USD': 1, // Base
      'PKR': 278.50, // Example fixed rate
  }
};

type Category = keyof typeof unitConversions;

const UnitConverterScreen: React.FC<{ onClose: () => void; }> = ({ onClose }) => {
  const [category, setCategory] = useState<Category>('Length');
  const [fromUnit, setFromUnit] = useState<string>('Kilometers');
  const [toUnit, setToUnit] = useState<string>('Miles');
  const [fromValue, setFromValue] = useState('1');
  const [toValue, setToValue] = useState('');
  const [activeInput, setActiveInput] = useState<'from' | 'to'>('from');

  const unitsForCategory = useMemo(() => Object.keys(unitConversions[category]), [category]);

  useEffect(() => {
    const newUnits = Object.keys(unitConversions[category]);
    setFromUnit(newUnits[0]);
    setToUnit(newUnits[1] || newUnits[0]);
    setFromValue('1');
  }, [category]);

  const calculateConversion = useCallback((valStr: string, from: string, to: string) => {
    const val = parseFloat(valStr);
    if (isNaN(val) || !from || !to) return '';
    
    let result;
    if (category === 'Temperature') {
        const tempUnits = unitConversions.Temperature;
        const fromKey = from as keyof typeof tempUnits;
        const toKey = to as keyof typeof tempUnits;
        const baseValue = tempUnits[fromKey].toBase(val);
        result = tempUnits[toKey].fromBase(baseValue).toFixed(2);
    } else {
        const otherUnits = unitConversions[category] as Record<string, number>;
        const baseValue = val * otherUnits[from];
        result = (baseValue / otherUnits[to]).toFixed(4);
    }
    return String(parseFloat(result));
  }, [category]);

  useEffect(() => {
    if (activeInput === 'from') {
        setToValue(calculateConversion(fromValue, fromUnit, toUnit));
    }
  }, [fromValue, fromUnit, toUnit, activeInput, calculateConversion]);

  useEffect(() => {
    if (activeInput === 'to') {
        setFromValue(calculateConversion(toValue, toUnit, fromUnit));
    }
  }, [toValue, fromUnit, toUnit, activeInput, calculateConversion]);

  const handleFromValueChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setActiveInput('from');
    setFromValue(e.target.value);
  }

  const handleToValueChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setActiveInput('to');
    setToValue(e.target.value);
  }
  
  const swapUnits = () => {
      const currentFrom = fromUnit;
      setFromUnit(toUnit);
      setToUnit(currentFrom);
      // Recalculate based on the new 'from' value
      setActiveInput('from');
      setToValue(calculateConversion(fromValue, toUnit, currentFrom));
  };


  const UnitSelect = ({ value, onChange, units }: { value: string; onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void; units: string[] }) => (
    <select value={value} onChange={onChange} className="bg-transparent text-white p-2 rounded-md capitalize w-full appearance-none text-left text-2xl font-semibold focus:outline-none">
      {units.map(u => <option key={u} value={u} className="bg-zinc-800 text-white">{u}</option>)}
    </select>
  );

  return (
    <div className="absolute inset-0 bg-black z-30 flex flex-col p-6 animate-slide-up text-[var(--ios-display-text)]">
        <header className="flex justify-between items-center mb-6 flex-shrink-0">
            <h1 className="text-3xl font-bold">Unit Converter</h1>
            <button onClick={onClose} className="text-zinc-500 hover:text-white text-3xl">&times;</button>
        </header>

        <div className="bg-zinc-800 p-4 rounded-xl flex flex-col">
            <UnitSelect value={fromUnit} onChange={(e) => setFromUnit(e.target.value)} units={unitsForCategory} />
            <input type="number" value={fromValue} onChange={handleFromValueChange} className="w-full bg-transparent text-4xl text-right outline-none font-light"/>
        </div>

        <div className="text-center text-3xl my-4 text-zinc-500 flex justify-center">
            <button onClick={swapUnits} className="bg-zinc-700 rounded-full h-10 w-10 flex items-center justify-center text-white text-xl">
            &darr;&uarr;
            </button>
        </div>

        <div className="bg-zinc-800 p-4 rounded-xl flex flex-col">
            <UnitSelect value={toUnit} onChange={(e) => setToUnit(e.target.value)} units={unitsForCategory} />
            <input type="number" value={toValue} onChange={handleToValueChange} className="w-full bg-transparent text-4xl text-right outline-none font-light" readOnly/>
        </div>

        <div className="flex-grow flex items-center justify-center">
            <div className="grid grid-cols-3 gap-4 w-full max-w-sm">
            {(Object.keys(unitConversions) as Category[]).map(cat => (
                <button 
                    key={cat} 
                    onClick={() => setCategory(cat)} 
                    className={`p-3 rounded-lg font-semibold text-center transition-colors ${category === cat ? 'bg-zinc-600 text-white' : 'bg-zinc-800 text-zinc-400'}`}>
                {cat}
                </button>
            ))}
            </div>
        </div>
    </div>
  );
};

export default UnitConverterScreen;