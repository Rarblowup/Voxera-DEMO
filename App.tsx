import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Screen, Personality, CallFeedback, TranscriptionEntry, AppScreen, CallSummary, Json } from './types';
import { PERSONALITIES } from './constants';
import { supabase } from './services/supabaseClient';
import { Session } from '@supabase/supabase-js';

import SplashScreen from './components/SplashScreen';
import DashboardScreen from './components/DashboardScreen';
import AnalyticsScreen from './components/AnalyticsScreen';
import SettingsScreen from './components/SettingsScreen';
import CallScreen from './components/CallScreen';
import FeedbackScreen from './components/FeedbackScreen';
import PricingScreen from './components/PricingScreen';
import BottomNavBar from './components/BottomNavBar';
import AuthScreen from './components/AuthScreen';
import GuidedPersonalityCreator from './components/GuidedPersonalityCreator';
import { getAiCallFeedback } from './services/geminiService';
import DemoCallScreen from './components/DemoCallScreen';
import PaymentProcessingScreen from './components/PaymentProcessingScreen';
import PaymentStatusModal from './components/PaymentStatusModal';

const App: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [isProfileLoading, setIsProfileLoading] = useState(true);
  const [session, setSession] = useState<Session | null>(null);
  const [screen, setScreen] = useState<Screen>('splash');
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [userPhone, setUserPhone] = useState('');
  const [userProvider, setUserProvider] = useState('');
  const [subscriptionStatus, setSubscriptionStatus] = useState<'free' | 'pro'>('free');
  const [selectedPersonality, setSelectedPersonality] = useState<Personality>(PERSONALITIES[0]);
  const [lastCallFeedback, setLastCallFeedback] = useState<CallFeedback | null>(null);
  const [callHistory, setCallHistory] = useState<CallSummary[]>([]);
  const [callStartTime, setCallStartTime] = useState<number | null>(null);
  const [userPersonalities, setUserPersonalities] = useState<Personality[]>([]);
  const [isCreatingPersonality, setIsCreatingPersonality] = useState(false);
  const [isDemoFlow, setIsDemoFlow] = useState(false);
  const [isPricingModalOpen, setIsPricingModalOpen] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<'idle' | 'processing' | 'success' | 'failed'>('idle');
  
  // Settings state
  const [userLanguage, setUserLanguage] = useState('English');
  const [selectedVoice, setSelectedVoice] = useState<'male' | 'female'>('female');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [reduceMotion, setReduceMotion] = useState(false);
  const [autoLanguageTrack, setAutoLanguageTrack] = useState(true);
  const [playbackSpeed, setPlaybackSpeed] = useState('1.0x');

  const isFirstCall = callHistory.length === 0;

  useEffect(() => {
    if (session) {
      document.body.classList.toggle('pro-tier', subscriptionStatus === 'pro');
      document.body.classList.toggle('free-tier', subscriptionStatus === 'free');
    } else {
      // When no session, remove both classes so animations are enabled on auth/splash screens
      document.body.classList.remove('pro-tier', 'free-tier');
    }
  }, [session, subscriptionStatus]);

  // Load settings from localStorage on initial load
  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem('theme') as 'dark' | 'light' || 'dark';
      setTheme(savedTheme);
      document.body.classList.toggle('light-theme', savedTheme === 'light');
      
      const savedLang = localStorage.getItem('userLanguage') || 'English';
      setUserLanguage(savedLang);
      const savedVoice = (localStorage.getItem('selectedVoice') as 'male' | 'female') || 'female';
      setSelectedVoice(savedVoice);
      const savedReduceMotion = localStorage.getItem('reduceMotion') === 'true';
      setReduceMotion(savedReduceMotion);
      document.body.classList.toggle('reduce-motion', savedReduceMotion);
      const savedAutoLang = localStorage.getItem('autoLanguageTrack') !== 'false';
      setAutoLanguageTrack(savedAutoLang);
      const savedPlaybackSpeed = localStorage.getItem('playbackSpeed') || '1.0x';
      setPlaybackSpeed(savedPlaybackSpeed);

    } catch (e) {
      console.error("Failed to parse settings from storage", e);
    }
  }, []);
  
  const fetchUserData = useCallback(async (userId: string) => {
    try {
        const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (profileData) {
        setUserName(profileData.username || '');
        setUserPhone(profileData.phone || '');
        setSubscriptionStatus(profileData.subscription_status as 'free' | 'pro');
      } else {
        console.error("Error fetching profile:", profileError?.message);
      }

      const { data: personalitiesData, error: personalitiesError } = await supabase
        .from('user_personalities')
        .select('*')
        .eq('user_id', userId);

      if (personalitiesData) {
        setUserPersonalities(personalitiesData);
      } else {
        console.error("Error fetching user personalities:", personalitiesError?.message);
      }

      const { data: historyData, error: historyError } = await supabase
        .from('call_history')
        .select('*')
        .eq('user_id', userId)
        .order('date', { ascending: false });

      if (historyData) {
        setCallHistory(historyData.map(item => ({
          ...item,
          personality: item.personality as unknown as Personality,
          feedback: item.feedback as unknown as CallFeedback,
          transcript: item.transcript as unknown as TranscriptionEntry[],
          date: new Date(item.date),
        })));
      } else {
        console.error("Error fetching call history:", historyError?.message);
      }
    } finally {
        setIsProfileLoading(false);
    }
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setIsLoading(false);
      if (session?.user?.app_metadata?.provider) {
          setUserProvider(session.user.app_metadata.provider);
      }
      if (session?.user.email) {
          setUserEmail(session.user.email);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session?.user?.app_metadata?.provider) {
          setUserProvider(session.user.app_metadata.provider);
      }
       if (session?.user.email) {
          setUserEmail(session.user.email);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // This effect handles data fetching when the user session changes (e.g., login, logout).
  useEffect(() => {
    if (session) {
      setIsProfileLoading(true);
      fetchUserData(session.user.id);
    } else {
      setIsProfileLoading(false);
      // If there's no session and we're not on the splash screen, go to the auth screen.
      if (screen !== 'splash') {
        setScreen('auth');
      }
    }
  }, [session, fetchUserData]);

  // This effect handles redirecting the user to the dashboard after they log in.
  useEffect(() => {
    if (session && (screen === 'auth' || screen === 'splash')) {
      setScreen('dashboard');
    }
  }, [session, screen]);


  useEffect(() => {
    if (screen === 'splash') {
      const timer = setTimeout(() => {
          setIsLoading(false);
          setScreen(!session ? 'auth' : 'dashboard')
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [screen, session]);
  
  // Settings Handlers
  const handleToggleTheme = useCallback(() => {
    setTheme(current => {
      const newTheme = current === 'dark' ? 'light' : 'dark';
      localStorage.setItem('theme', newTheme);
      document.body.classList.toggle('light-theme', newTheme === 'light');
      return newTheme;
    });
  }, []);

  const handleSetSelectedVoice = useCallback((voice: 'male' | 'female') => {
    setSelectedVoice(voice);
    localStorage.setItem('selectedVoice', voice);
  }, []);

  const handleSetPlaybackSpeed = useCallback((speed: string) => {
    setPlaybackSpeed(speed);
    localStorage.setItem('playbackSpeed', speed);
  }, []);

  const handleSetUserLanguage = useCallback((language: string) => {
    setUserLanguage(language);
    localStorage.setItem('userLanguage', language);
  }, []);

  const handleSetReduceMotion = useCallback((enabled: boolean) => {
    setReduceMotion(enabled);
    document.body.classList.toggle('reduce-motion', enabled);
    localStorage.setItem('reduceMotion', String(enabled));
  }, []);

  const handleSetAutoLanguageTrack = useCallback((enabled: boolean) => {
    setAutoLanguageTrack(enabled);
    localStorage.setItem('autoLanguageTrack', String(enabled));
  }, []);

  const handleUpdateUser = useCallback(async (name: string, phone: string) => {
    if (!session) return;
    const oldName = userName;
    const oldPhone = userPhone;
    setUserName(name);
    setUserPhone(phone);
    const { error } = await supabase
        .from('profiles')
        .update({ username: name, phone: phone })
        .eq('id', session.user.id);
    if (error) {
        console.error("Error updating user profile:", error.message);
        setUserName(oldName); // Revert optimistic update
        setUserPhone(oldPhone);
    }
  }, [session, userName, userPhone]);


  const handleClearCallHistory = useCallback(async () => {
    if (!session) return;
    setCallHistory([]); // Optimistic update
    const { error } = await supabase.from('call_history').delete().match({ user_id: session.user.id });
    if (error) {
      console.error("Error clearing call history:", error.message);
      fetchUserData(session.user.id); // Re-fetch to sync
    }
  }, [session, fetchUserData]);

  const handleDeletePersonality = useCallback(async (personalityId: string) => {
    if (!session) return;
    setUserPersonalities(prev => prev.filter(p => p.id !== personalityId)); // Optimistic update
    const { error } = await supabase.from('user_personalities').delete().match({ id: personalityId, user_id: session.user.id });
    if (error) {
      console.error("Error deleting personality:", error.message);
      fetchUserData(session.user.id); // Re-fetch to sync
    }
  }, [session, fetchUserData]);

  const handleSavePersonality = useCallback(async (personalityData: Omit<Personality, 'id'>) => {
    if (!session || subscriptionStatus !== 'pro') {
        alert("You must be a Pro subscriber to save custom personas.");
        return;
    }

    setIsCreatingPersonality(false);

    const { data, error } = await supabase
      .from('user_personalities')
      .insert({
        user_id: session.user.id,
        name: personalityData.name,
        description: personalityData.description,
        systemPrompt: personalityData.systemPrompt,
      })
      .select()
      .single();

    if (error) {
      console.error("Error saving new personality:", error.message);
      alert("There was an error saving your persona. Please try again.");
    } else if (data) {
      const newPersonality: Personality = {
          id: data.id,
          name: data.name,
          description: data.description,
          systemPrompt: data.systemPrompt,
      };
      setUserPersonalities(prev => [...prev, newPersonality]);
    }
  }, [session, subscriptionStatus]);

  const handleLogout = useCallback(async () => {
    await supabase.auth.signOut();
  }, []);

  const handleEndCall = useCallback(async (transcript: TranscriptionEntry[]) => {
    setIsDemoFlow(false);
    setScreen('feedback');
    setLastCallFeedback(null);

    const callEndTime = Date.now();
    const duration = callStartTime ? Math.floor((callEndTime - callStartTime) / 1000) : 0;
    
    const fullTranscriptText = transcript.map(t => `${t.speaker === 'user' ? 'User' : 'AI'}: ${t.text}`).join('\n');
    const feedback = await getAiCallFeedback(fullTranscriptText);

    const finalFeedback: CallFeedback = feedback || { 
        confidence: 0, 
        clarity: 0, 
        emotionalStability: 0, 
        summary: 'Could not analyze call. Please check your connection or API key.', 
        strengths: [] 
    };
    
    setLastCallFeedback(finalFeedback);
    
    if (session) {
        const newCallSummary: CallSummary = {
            id: `call_${Date.now()}`,
            personality: selectedPersonality,
            date: new Date(),
            duration: duration,
            feedback: finalFeedback,
            transcript: transcript,
        };

        setCallHistory(prev => [newCallSummary, ...prev]);

        supabase.from('call_history').insert({
            user_id: session.user.id,
            personality: selectedPersonality as unknown as Json,
            date: newCallSummary.date.toISOString(),
            duration: newCallSummary.duration,
            feedback: finalFeedback as unknown as Json,
            transcript: transcript as unknown as Json,
        }).then(({ error }) => {
            if (error) {
                console.error("Error saving call history to Supabase:", error.message);
            }
        });
    }
  }, [selectedPersonality, callStartTime, session]);

  const handleStartDemoCall = useCallback(() => {
    setIsDemoFlow(true);
    setScreen('demo-call');
  }, []);

  const handleEndDemoCall = useCallback(() => {
    const fakeFeedback: CallFeedback = {
      confidence: parseFloat((Math.random() * 2 + 6).toFixed(1)), // 6.0 - 8.0
      clarity: parseFloat((Math.random() * 1.5 + 7).toFixed(1)), // 7.0 - 8.5
      emotionalStability: parseFloat((Math.random() * 2.5 + 6.5).toFixed(1)), // 6.5 - 9.0
      summary: "This is a sample analysis of your performance. Upgrade to Pro to get real, in-depth feedback from our advanced AI on every call.",
      strengths: ["Good Pace", "Clear Tone"],
    };
    setLastCallFeedback(fakeFeedback);
    setScreen('feedback');
  }, []);


  const handleSubscription = useCallback(async () => {
    setIsPricingModalOpen(false);

    if (!session) {
        setScreen('auth');
        return;
    }
    
    // As requested, open the payment/ordering page in a new browser tab.
    window.open('https://example.com/subscribe', '_blank');

    // To maintain the app's flow for this demo, we'll continue to simulate
    // the payment process internally after opening the tab.
    setPaymentStatus('processing');

    // Simulate payment processing delay
    setTimeout(async () => {
        const { error } = await supabase
          .from('profiles')
          .update({ subscription_status: 'pro' })
          .eq('id', session.user.id);

        if (error) {
          console.error("Error updating subscription status:", error.message);
          setPaymentStatus('failed');
        } else {
          setSubscriptionStatus('pro'); // Officially update on success
          setPaymentStatus('success');
        }
    }, 2500);

  }, [session]);

  const handleNavigation = (s: AppScreen) => setScreen(s);
  const handleStartCall = (p: Personality) => { 
      setSelectedPersonality(p); 
      setCallStartTime(Date.now());
      setScreen('call'); 
  };

  const renderScreen = () => {
    if (isLoading) return <SplashScreen />;

    if (!session) return <AuthScreen />;
    
    if (isProfileLoading) return <SplashScreen />;

    if (isCreatingPersonality) return <GuidedPersonalityCreator onSave={handleSavePersonality} onClose={() => setIsCreatingPersonality(false)} />;
    
    switch (screen) {
        case 'splash': return <SplashScreen />;
        case 'auth': return <AuthScreen />;
        case 'demo-call': return <DemoCallScreen onEndDemoCall={handleEndDemoCall} />;
        case 'call': return <CallScreen personality={selectedPersonality} onEndCall={handleEndCall} isDemo={isFirstCall} selectedVoice={selectedVoice} />;
        case 'feedback': return <FeedbackScreen feedback={lastCallFeedback} onGoToDashboard={() => setScreen('dashboard')} onUpgrade={() => setIsPricingModalOpen(true)} isFirstCall={isFirstCall} subscriptionStatus={subscriptionStatus} isDemoFeedback={isDemoFlow} />;
        case 'dashboard': case 'analytics': case 'settings':
          return (
              <div className="h-screen w-screen flex flex-col bg-black font-sans max-w-md mx-auto border-x border-zinc-800 relative">
                  <main className="flex-grow overflow-y-auto">
                      {screen === 'dashboard' && <DashboardScreen userName={userName} onStartCall={handleStartCall} onNavigate={handleNavigation} callHistory={callHistory} onShowPricing={() => setIsPricingModalOpen(true)} personalities={[...PERSONALITIES, ...userPersonalities]} onOpenCreator={() => setIsCreatingPersonality(true)} subscriptionStatus={subscriptionStatus} onStartDemoCall={handleStartDemoCall} />}
                      {screen === 'analytics' && <AnalyticsScreen callHistory={callHistory} onStartPractice={() => handleNavigation('dashboard')} />}
                      {screen === 'settings' && <SettingsScreen 
                        userName={userName} userEmail={userEmail} userPhone={userPhone} userProvider={userProvider} onLogout={handleLogout}
                        onShowPricing={() => setIsPricingModalOpen(true)} onClearHistory={handleClearCallHistory} onUpdateUser={handleUpdateUser}
                        subscriptionStatus={subscriptionStatus}
                        userPersonalities={userPersonalities}
                        onDeletePersonality={handleDeletePersonality}
                        onOpenCreator={() => setIsCreatingPersonality(true)}
                        // Preferences
                        selectedVoice={selectedVoice} onSetSelectedVoice={handleSetSelectedVoice}
                        playbackSpeed={playbackSpeed} onSetPlaybackSpeed={handleSetPlaybackSpeed}
                        userLanguage={userLanguage} onSetUserLanguage={handleSetUserLanguage}
                        // Display & Accessibility
                        isLightMode={theme === 'light'} onToggleTheme={handleToggleTheme}
                        reduceMotion={reduceMotion} onSetReduceMotion={handleSetReduceMotion}
                        autoLanguageTrack={autoLanguageTrack} onSetAutoLanguageTrack={handleSetAutoLanguageTrack}
                      />}
                  </main>
                  <BottomNavBar activeScreen={screen} onNavigate={handleNavigation} />
                  {isPricingModalOpen && <PricingScreen isModal={true} onClose={() => setIsPricingModalOpen(false)} onSubscribe={handleSubscription} />}
              </div>
          )
        default: return <SplashScreen />;
    }
  };

  return (
    <div className="w-full h-screen bg-black text-white overflow-hidden flex items-center justify-center">
      {renderScreen()}
      {paymentStatus === 'processing' && <PaymentProcessingScreen />}
      {(paymentStatus === 'success' || paymentStatus === 'failed') && (
          <PaymentStatusModal
              status={paymentStatus}
              onClose={() => setPaymentStatus('idle')}
          />
      )}
    </div>
  );
};

export default App;