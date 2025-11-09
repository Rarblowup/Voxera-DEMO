import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Personality, CallFeedback, TranscriptionEntry } from '../types';
// FIX: LiveSession is not an exported member of @google/genai.
import { GoogleGenAI, LiveServerMessage, Modality } from "@google/genai";
import { createPcmBlob, decodeAudioData, decode } from '../services/geminiService';

// FIX: Define a local interface for the session object based on its usage since it's not exported from the library.
interface LiveSession {
  close: () => void;
  sendRealtimeInput: (input: { media: { data: string; mimeType: string; } }) => void;
}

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

const MuteIcon = () => (
    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/></svg>
);

const UnmuteIcon = () => (
    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>
);

const OptionsIcon = () => (
    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/></svg>
);

const EndCallIcon = () => (
  <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24"><path d="M12 9c-1.6 0-3.15.25-4.62.72v3.1c0 .34-.02.67-.05.99H12c1.38 0 2.5 1.12 2.5 2.5S13.38 19 12 19s-2.5-1.12-2.5-2.5c0-.21.03-.42.07-.62-.43-.1-.85-.23-1.25-.4L7.5 16.29c-.33.33-.85.33-1.18 0l-.54-.54c-.33-.33-.33-.85 0-1.18L12.5 7.84c.48-.48 1.13-.74 1.8-.74.67 0 1.32.26 1.8.74l.54.54c.33.33.33.85 0 1.18l-1.01 1.01c-.37.37-.89.57-1.43.57H12zm1.29-5.46L6.5 10.33c.03-.32.05-.65.05-.98V6.24c1.47-.47 3.02-.74 4.62-.74.92 0 1.82.13 2.66.38l-2.54-2.54zM21 12.28c0-4.08-2.68-7.53-6.44-8.83l-1.12 1.12c3.02 1.11 5.06 4.04 5.06 7.4v.28c0 .33.02.66.05.98l.45-.31c.33-.23.77-.15 1 .18l.54.54c.33.33.33.85 0 1.18l-1.64 1.64c.05.15.08.31.08.48 0 1.1-.9 2-2 2s-2-.9-2-2c0-.17.03-.33.08-.48l-1.25-1.25c-.14-.14-.29-.27-.45-.38-.97.54-2.05.83-3.18.83-2.18 0-4.17-.75-5.83-2.02l-1.12 1.12C6.47 18.79 9.08 20 12 20c.44 0 .88-.02 1.31-.06 3.12-.39 5.69-2.96 5.69-6.08v-.28c0-.9-.13-1.78-.38-2.61l.38-.38z"/></svg>
);

interface CallScreenProps {
  personality: Personality;
  onEndCall: (transcript: TranscriptionEntry[]) => void;
  isDemo: boolean;
  selectedVoice: 'male' | 'female';
}

const CallScreen: React.FC<CallScreenProps> = ({ personality, onEndCall, isDemo, selectedVoice }) => {
  const [status, setStatus] = useState<'connecting' | 'connected' | 'ending' | 'error'>('connecting');
  const [transcriptions, setTranscriptions] = useState<TranscriptionEntry[]>([]);
  const [currentInterim, setCurrentInterim] = useState('');
  const [currentAiText, setCurrentAiText] = useState('');
  const [isMuted, setIsMuted] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  
  const sessionRef = useRef<LiveSession | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const dataArrayRef = useRef<Uint8Array | null>(null);
  const waveformCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameIdRef = useRef<number | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  
  const currentInputTranscriptionRef = useRef('');
  const currentOutputTranscriptionRef = useRef('');

  useEffect(() => {
    let timerInterval: ReturnType<typeof setInterval>;
    if (status === 'connected') {
        timerInterval = setInterval(() => {
            setCallDuration(prevDuration => prevDuration + 1);
        }, 1000);
    }
    return () => {
        if (timerInterval) clearInterval(timerInterval);
    };
  }, [status]);

  const formatDuration = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
  };

  const endCall = useCallback(async () => {
    if (status === 'ending') return;
    setStatus('ending');
    
    if (animationFrameIdRef.current) cancelAnimationFrame(animationFrameIdRef.current);
    if (scriptProcessorRef.current) scriptProcessorRef.current.disconnect();
    if (mediaStreamRef.current) mediaStreamRef.current.getTracks().forEach(track => track.stop());
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close().catch(e => console.error("Error closing audio context", e instanceof Error ? e.message : String(e)));
    }
    
    if (sessionRef.current) {
        sessionRef.current.close();
        sessionRef.current = null;
    }
    
    onEndCall(transcriptions);
    
  }, [transcriptions, onEndCall, status]);

  const toggleMute = useCallback(() => {
    if (mediaStreamRef.current) {
        mediaStreamRef.current.getAudioTracks().forEach(track => {
            track.enabled = !track.enabled;
        });
        setIsMuted(prev => !prev);
    }
  }, []);

  useEffect(() => {
    let demoTimer: ReturnType<typeof setTimeout>;
    if (isDemo) {
      demoTimer = setTimeout(() => {
        endCall();
      }, 30000); // 30-second demo call
    }
    return () => clearTimeout(demoTimer);
  }, [isDemo, endCall]);
  
  const drawWaveform = useCallback(() => {
    if (!analyserRef.current || !dataArrayRef.current || !waveformCanvasRef.current) return;

    const analyser = analyserRef.current;
    const dataArray = dataArrayRef.current;
    const canvas = waveformCanvasRef.current;
    const canvasCtx = canvas.getContext('2d');
    
    if (!canvasCtx) return;
    
    const style = getComputedStyle(document.body);
    const isLightTheme = document.body.classList.contains('light-theme');

    analyser.getByteTimeDomainData(dataArray);

    canvasCtx.fillStyle = style.getPropertyValue(isLightTheme ? '--surface-1' : '--surface-3').trim();
    canvasCtx.fillRect(0, 0, canvas.width, canvas.height);
    canvasCtx.lineWidth = 2;
    canvasCtx.strokeStyle = style.getPropertyValue('--text-color').trim();
    canvasCtx.shadowBlur = 5;
    canvasCtx.shadowColor = isLightTheme ? 'rgba(0, 0, 0, 0.1)' : 'rgba(255, 255, 255, 0.5)';
    canvasCtx.beginPath();
    
    const sliceWidth = canvas.width * 1.0 / analyser.frequencyBinCount;
    let x = 0;

    for (let i = 0; i < analyser.frequencyBinCount; i++) {
        const v = dataArray[i] / 128.0;
        const y = v * canvas.height / 2;
        if (i === 0) {
            canvasCtx.moveTo(x, y);
        } else {
            canvasCtx.lineTo(x, y);
        }
        x += sliceWidth;
    }

    canvasCtx.lineTo(canvas.width, canvas.height / 2);
    canvasCtx.stroke();
    
    animationFrameIdRef.current = requestAnimationFrame(drawWaveform);
  }, []);

  const setupAudioProcessing = useCallback(async (sessionPromise: Promise<LiveSession>) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const context = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      audioContextRef.current = context;
      
      const source = context.createMediaStreamSource(stream);
      
      analyserRef.current = context.createAnalyser();
      analyserRef.current.fftSize = 2048;
      dataArrayRef.current = new Uint8Array(analyserRef.current.frequencyBinCount);
      source.connect(analyserRef.current);
      
      const processor = context.createScriptProcessor(4096, 1, 1);
      scriptProcessorRef.current = processor;
      
      processor.onaudioprocess = (audioProcessingEvent) => {
        const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
        const pcmBlob = createPcmBlob(inputData);
        sessionPromise.then((session) => {
          session.sendRealtimeInput({ media: pcmBlob });
        });
      };
      
      source.connect(processor);
      processor.connect(context.destination);
      
      drawWaveform();
      setStatus('connected');
    } catch (err) {
      console.error('Error accessing microphone:', err instanceof Error ? err.message : String(err));
      setStatus('error');
    }
  }, [drawWaveform]);
  
  useEffect(() => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });
    let outputAudioContext: AudioContext;
    let nextStartTime = 0;
    
    const voiceName = selectedVoice === 'female' ? 'Kore' : 'Fenrir';

    const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks: {
            onopen: () => {
                console.log('Session opened.');
                setupAudioProcessing(sessionPromise);
            },
            onmessage: async (message: LiveServerMessage) => {
                // When user speaks, their interim transcript is built up.
                if(message.serverContent?.inputTranscription) {
                    const text = message.serverContent.inputTranscription.text;
                    currentInputTranscriptionRef.current += text;
                    setCurrentInterim(currentInputTranscriptionRef.current);
                }

                // When AI speaks, its transcript is built up, and we clear the user's interim display.
                if (message.serverContent?.outputTranscription) {
                    if (currentInterim) {
                        setCurrentInterim('');
                    }
                    const text = message.serverContent.outputTranscription.text;
                    currentOutputTranscriptionRef.current += text;
                    setCurrentAiText(currentOutputTranscriptionRef.current);
                }
                
                // At the end of a turn (user speaks, AI replies), we finalize the transcript entries.
                if (message.serverContent?.turnComplete) {
                    const userInput = currentInputTranscriptionRef.current.trim();
                    const aiOutput = currentOutputTranscriptionRef.current.trim();
                    
                    setTranscriptions(prev => {
                        const newEntries: TranscriptionEntry[] = [];
                        if (userInput) newEntries.push({ speaker: 'user', text: userInput });
                        if (aiOutput) newEntries.push({ speaker: 'ai', text: aiOutput });
                        
                        // Prevent adding empty turns to the history
                        if (newEntries.length > 0) {
                           return [...prev, ...newEntries];
                        }
                        return prev;
                    });
                    
                    // Reset for the next turn
                    currentInputTranscriptionRef.current = '';
                    currentOutputTranscriptionRef.current = '';
                    setCurrentInterim('');
                    setCurrentAiText('');
                }

                const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
                if (base64Audio) {
                    if (!outputAudioContext || outputAudioContext.state === 'closed') {
                        outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
                    }
                    nextStartTime = Math.max(nextStartTime, outputAudioContext.currentTime);
                    const audioBuffer = await decodeAudioData(decode(base64Audio), outputAudioContext, 24000, 1);
                    const source = outputAudioContext.createBufferSource();
                    source.buffer = audioBuffer;
                    source.connect(outputAudioContext.destination);
                    source.start(nextStartTime);
                    nextStartTime += audioBuffer.duration;
                }
            },
            onerror: (e: ErrorEvent) => {
                console.error('Session error:', e.message);
                setStatus('error');
            },
            onclose: (e: CloseEvent) => {
                console.log('Session closed.');
            },
        },
        config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
                voiceConfig: { prebuiltVoiceConfig: { voiceName } },
            },
            outputAudioTranscription: {},
            inputAudioTranscription: {},
            systemInstruction: personality.systemPrompt,
        },
    });

    sessionPromise.then(session => {
        sessionRef.current = session;
    }).catch(err => {
        console.error("Failed to connect live session", err instanceof Error ? err.message : String(err));
        setStatus('error');
    });

    return () => {
        if(sessionRef.current) {
            sessionRef.current.close();
        }
        if (outputAudioContext) outputAudioContext.close();
        if (animationFrameIdRef.current) cancelAnimationFrame(animationFrameIdRef.current);
        if (scriptProcessorRef.current) scriptProcessorRef.current.disconnect();
        if (mediaStreamRef.current) mediaStreamRef.current.getTracks().forEach(track => track.stop());
        if (audioContextRef.current && audioContextRef.current.state !== 'closed') audioContextRef.current.close();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [personality, selectedVoice]);

  return (
    <div className="h-screen w-screen bg-black flex items-center justify-center p-4 animate-fade-in">
        <div className="bg-zinc-900 rounded-[40px] border-2 border-zinc-800 shadow-2xl shadow-black p-6 flex flex-col h-[95vh] max-h-[800px] w-full max-w-sm mx-auto overflow-hidden">
            
            {/* Header info */}
            <div className="text-center mb-4 flex-shrink-0">
                <p className="text-lg font-bold text-white">{personality.name}</p>
                <p className={`text-sm tabular-nums tracking-wider ${status === 'connected' ? 'text-green-400' : 'text-yellow-400'}`}>
                    {status === 'connected' 
                        ? `${formatDuration(callDuration)}${isDemo ? ' (Demo)' : ''}`
                        : status.toUpperCase()}
                </p>
            </div>
            
            {/* AI Avatar */}
            <div className="flex-grow flex flex-col items-center justify-center space-y-4">
                <div className="w-24 h-24 bg-gray-800 rounded-full flex items-center justify-center border-2 border-gray-700">
                    <AiAvatarIcon />
                </div>
                <div>
                    <p className="text-white text-lg font-semibold">AI Avatar</p>
                    <p className="text-gray-400 text-sm text-center">{status === 'connected' ? 'Listening...' : status}</p>
                </div>
            </div>

            {/* Waveform & Subtitles */}
            <div className="flex-shrink-0 h-48 flex flex-col items-center justify-center relative">
                <canvas ref={waveformCanvasRef} className="w-full h-24"></canvas>
                <div className="h-24 w-full text-center p-2 flex items-center justify-center overflow-hidden">
                    <p className="text-gray-300 italic text-lg leading-tight">
                      {currentInterim || currentAiText || transcriptions.filter(t=>t.speaker === 'ai').pop()?.text || '...'}
                    </p>
                </div>
            </div>

            {/* Controls */}
            <div className="flex-shrink-0 flex justify-around items-center pt-4 pb-2">
                 <button
                    onClick={toggleMute}
                    className="bg-gray-700 hover:bg-gray-600 text-white rounded-full p-4 transition-all"
                >
                    {isMuted ? <MuteIcon /> : <UnmuteIcon />}
                </button>
                 <button
                    onClick={endCall}
                    disabled={status === 'ending'}
                    className="bg-red-600 hover:bg-red-700 disabled:bg-red-900 text-white rounded-full p-5 shadow-[0_0_20px_rgba(255,0,0,0.5)] transition-all duration-300 hover:scale-105"
                >
                    <EndCallIcon />
                </button>
                <button
                    onClick={() => alert('Options are not available during a call.')}
                    className="bg-gray-700 hover:bg-gray-600 text-white rounded-full p-4 transition-all"
                >
                    <OptionsIcon />
                </button>
            </div>
        </div>
    </div>
  );
};

export default CallScreen;