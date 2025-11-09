import React, { useState, useEffect, useRef, useCallback } from 'react';

// --- Constants ---
const DEMO_MESSAGE = "Hi, this is the demo call of Voxera, the #1 and only conversational skill builder AI app.";
const DEMO_DURATION_S = 12;

// --- Helper Components ---
const AiAvatarIcon = () => (
    <svg className="w-12 h-12 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
        <circle cx="12" cy="12" r="10" />
        <circle cx="12" cy="12" r="3" />
        <line x1="12" y1="2" x2="12" y2="5" />
        <line x1="12" y1="19" x2="12" y2="22" />
        <line x1="2" y1="12" x2="5" y2="12" />
        <line x1="19" y1="12" x2="22" y2="12" />
    </svg>
);

const EndCallIcon = () => (
  <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24"><path d="M12 9c-1.6 0-3.15.25-4.62.72v3.1c0 .34-.02.67-.05.99H12c1.38 0 2.5 1.12 2.5 2.5S13.38 19 12 19s-2.5-1.12-2.5-2.5c0-.21.03-.42.07-.62-.43-.1-.85-.23-1.25-.4L7.5 16.29c-.33.33-.85.33-1.18 0l-.54-.54c-.33-.33-.33-.85 0-1.18L12.5 7.84c.48-.48 1.13-.74 1.8-.74.67 0 1.32.26 1.8.74l.54.54c.33.33.33.85 0 1.18l-1.01 1.01c-.37.37-.89.57-1.43.57H12zm1.29-5.46L6.5 10.33c.03-.32.05-.65.05-.98V6.24c1.47-.47 3.02-.74 4.62-.74.92 0 1.82.13 2.66.38l-2.54-2.54zM21 12.28c0-4.08-2.68-7.53-6.44-8.83l-1.12 1.12c3.02 1.11 5.06 4.04 5.06 7.4v.28c0 .33.02.66.05.98l.45-.31c.33-.23.77-.15 1 .18l.54.54c.33.33.33.85 0 1.18l-1.64 1.64c.05.15.08.31.08.48 0 1.1-.9 2-2 2s-2-.9-2-2c0-.17.03-.33.08-.48l-1.25-1.25c-.14-.14-.29-.27-.45-.38-.97.54-2.05.83-3.18.83-2.18 0-4.17-.75-5.83-2.02l-1.12 1.12C6.47 18.79 9.08 20 12 20c.44 0 .88-.02 1.31-.06 3.12-.39 5.69-2.96 5.69-6.08v-.28c0-.9-.13-1.78-.38-2.61l.38-.38z"/></svg>
);

interface DemoCallScreenProps {
  onEndDemoCall: () => void;
}

const DemoCallScreen: React.FC<DemoCallScreenProps> = ({ onEndDemoCall }) => {
  const [duration, setDuration] = useState(0);
  const [displayText, setDisplayText] = useState('');
  const waveformCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameIdRef = useRef<number | null>(null);

  const formatDuration = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
  };

  const drawFakeWaveform = useCallback(() => {
    if (!waveformCanvasRef.current) return;
    const canvas = waveformCanvasRef.current;
    const canvasCtx = canvas.getContext('2d');
    if (!canvasCtx) return;

    const style = getComputedStyle(document.body);
    const isLightTheme = document.body.classList.contains('light-theme');
    
    let frame = 0;
    const animate = () => {
        const width = canvas.width;
        const height = canvas.height;
        
        canvasCtx.fillStyle = style.getPropertyValue(isLightTheme ? '--surface-1' : '--surface-3').trim();
        canvasCtx.fillRect(0, 0, width, height);
        canvasCtx.lineWidth = 2;
        canvasCtx.strokeStyle = style.getPropertyValue('--text-color').trim();
        canvasCtx.shadowBlur = 5;
        canvasCtx.shadowColor = isLightTheme ? 'rgba(0, 0, 0, 0.1)' : 'rgba(255, 255, 255, 0.5)';
        canvasCtx.beginPath();
        
        const frequency = 0.05;
        const amplitude = height / 4;
        const yOffset = height / 2;

        for (let x = 0; x < width; x++) {
            const y = yOffset + amplitude * Math.sin(x * frequency + frame * 0.1) * Math.sin(frame * 0.05);
            if (x === 0) {
                canvasCtx.moveTo(x, y);
            } else {
                canvasCtx.lineTo(x, y);
            }
        }
        canvasCtx.stroke();
        frame++;
        animationFrameIdRef.current = requestAnimationFrame(animate);
    }
    animate();
  }, []);

  useEffect(() => {
    drawFakeWaveform();
    return () => {
        if (animationFrameIdRef.current) {
            cancelAnimationFrame(animationFrameIdRef.current);
        }
    }
  }, [drawFakeWaveform]);

  useEffect(() => {
    // End call timer
    const endCallTimer = setTimeout(onEndDemoCall, DEMO_DURATION_S * 1000);

    // Duration counter
    const durationInterval = setInterval(() => {
      setDuration(prev => {
          if (prev >= DEMO_DURATION_S) {
              clearInterval(durationInterval);
              return DEMO_DURATION_S;
          }
          return prev + 1;
      });
    }, 1000);

    // Text animation
    const words = DEMO_MESSAGE.split(' ');
    let wordIndex = 0;
    setDisplayText(''); // Clear initially
    const textInterval = setInterval(() => {
      if (wordIndex < words.length) {
        setDisplayText(prev => (prev ? `${prev} ${words[wordIndex]}` : words[wordIndex]));
        wordIndex++;
      } else {
        clearInterval(textInterval);
      }
    }, 250); // Adjust speed for a natural feel

    return () => {
      clearTimeout(endCallTimer);
      clearInterval(durationInterval);
      clearInterval(textInterval);
    };
  }, [onEndDemoCall]);

  return (
    <div className="h-screen w-screen bg-black flex items-center justify-center p-4 animate-fade-in">
        <div className="bg-zinc-900 rounded-[40px] border-2 border-zinc-800 shadow-2xl shadow-black p-6 flex flex-col h-[95vh] max-h-[800px] w-full max-w-sm mx-auto overflow-hidden">
            
            <div className="text-center mb-4 flex-shrink-0">
                <p className="text-lg font-bold text-white">Demo Call</p>
                <p className="text-sm tabular-nums tracking-wider text-green-400">
                    {formatDuration(duration)}
                </p>
            </div>
            
            <div className="flex-grow flex flex-col items-center justify-center space-y-4">
                <div className="w-24 h-24 bg-gray-800 rounded-full flex items-center justify-center border-2 border-gray-700">
                    <AiAvatarIcon />
                </div>
                <div>
                    <p className="text-white text-lg font-semibold">AI Avatar</p>
                    <p className="text-gray-400 text-sm text-center">Speaking...</p>
                </div>
            </div>

            <div className="flex-shrink-0 h-48 flex flex-col items-center justify-center relative">
                <canvas ref={waveformCanvasRef} className="w-full h-24"></canvas>
                <div className="h-24 w-full text-center p-2 flex items-center justify-center overflow-hidden">
                    <p className="text-gray-300 italic text-lg leading-tight">
                      {displayText || '...'}
                    </p>
                </div>
            </div>

            <div className="flex-shrink-0 flex justify-around items-center pt-4 pb-2">
                 <div className="bg-gray-700/50 text-white/50 rounded-full p-4">
                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>
                 </div>
                 <button
                    disabled
                    className="bg-red-900 text-white/50 rounded-full p-5 shadow-[0_0_20px_rgba(255,0,0,0.2)]"
                >
                    <EndCallIcon />
                </button>
                <div className="bg-gray-700/50 text-white/50 rounded-full p-4">
                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/></svg>
                </div>
            </div>
        </div>
    </div>
  );
};

export default DemoCallScreen;
