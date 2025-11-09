import React, { useState, useEffect } from 'react';
import { Personality } from '../types';
import { 
    ProfileIcon, 
    WandIcon,
    TrashIcon, 
    PlusIcon,
    SpeedIcon,
    GlobeIcon,
    ThemeIcon,
    AccessibilityIcon,
    LanguageTrackIcon,
    CreditCardIcon
} from './icons';
import ConfirmationModal from './ConfirmationModal';
import LanguageSelectorModal from './LanguageSelectorModal';

// A simple, reusable Toggle component
const Toggle: React.FC<{ checked: boolean; onChange: (checked: boolean) => void }> = ({ checked, onChange }) => {
    return (
        <label className="relative inline-flex items-center cursor-pointer">
            <input 
                type="checkbox" 
                checked={checked} 
                onChange={(e) => onChange(e.target.checked)} 
                className="sr-only peer" 
            />
            <div className="w-11 h-6 bg-zinc-700 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-zinc-500"></div>
        </label>
    );
};

const SegmentedControl: React.FC<{
    options: string[];
    selected: string;
    onSelect: (option: string) => void;
}> = ({ options, selected, onSelect }) => {
    return (
        <div className="bg-zinc-900 p-1 rounded-lg flex">
            {options.map(opt => (
                <button
                    key={opt}
                    onClick={() => onSelect(opt)}
                    className={`w-full capitalize text-sm font-semibold py-1 px-3 rounded-md transition-colors ${selected.toLowerCase() === opt.toLowerCase() ? 'bg-zinc-700 text-white' : 'text-zinc-400 hover:text-white'}`}
                >
                    {opt}
                </button>
            ))}
        </div>
    );
};

const SettingsCard: React.FC<{ title: string; children: React.ReactNode; delay?: number; }> = ({ title, children, delay = 0 }) => (
    <section className="animate-parallax-rise premium-animation" style={{ animationDelay: `${delay}ms` }}>
        <h2 className="text-xl font-bold mb-4 px-1">{title}</h2>
        <div className="bg-zinc-900/70 backdrop-blur-sm border border-zinc-800 rounded-2xl overflow-hidden shadow-lg shadow-black/20">
            {children}
        </div>
    </section>
);

const SettingsCardRow: React.FC<{ icon: React.ReactNode; label: string; children?: React.ReactNode; isFirst?: boolean; onClick?: () => void; }> = ({ icon, label, children, isFirst = false, onClick }) => (
    <div
        onClick={onClick}
        className={`flex items-center justify-between p-4 min-h-[60px] ${!isFirst ? 'border-t border-zinc-800' : ''} ${onClick ? 'cursor-pointer hover:bg-zinc-800/60' : ''} transition-colors`}
    >
        <div className="flex items-center">
            <div className="text-zinc-400 w-6 mr-4 flex items-center justify-center">{icon}</div>
            <span className="text-zinc-100 font-medium">{label}</span>
        </div>
        <div className="text-zinc-400 flex items-center gap-2">
            {children}
        </div>
    </div>
);


interface SettingsProps {
  userName: string;
  userEmail: string;
  userPhone: string;
  userProvider: string;
  onLogout: () => void;
  onShowPricing: () => void;
  onClearHistory: () => void;
  onUpdateUser: (name: string, phone: string) => void;
  subscriptionStatus: 'free' | 'pro';
  
  // Preferences
  selectedVoice: 'male' | 'female';
  onSetSelectedVoice: (voice: 'male' | 'female') => void;
  playbackSpeed: string;
  onSetPlaybackSpeed: (speed: string) => void;
  userLanguage: string;
  onSetUserLanguage: (language: string) => void;

  // Display & Accessibility
  isLightMode: boolean;
  onToggleTheme: () => void;
  reduceMotion: boolean;
  onSetReduceMotion: (enabled: boolean) => void;
  autoLanguageTrack: boolean;
  onSetAutoLanguageTrack: (enabled: boolean) => void;
  
  // Personas
  userPersonalities: Personality[];
  onDeletePersonality: (id: string) => void;
  onOpenCreator: () => void;
}

const SettingsScreen: React.FC<SettingsProps> = (props) => {
  const { 
      onUpdateUser, onLogout, onClearHistory, subscriptionStatus,
      userPersonalities, onDeletePersonality, onOpenCreator, onShowPricing,
  } = props;
  
  const [callHistoryConfirmOpen, setCallHistoryConfirmOpen] = useState(false);
  const [personaToDelete, setPersonaToDelete] = useState<Personality | null>(null);
  const [isLangModalOpen, setIsLangModalOpen] = useState(false);
  
  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState(props.userName);
  const [editedPhone, setEditedPhone] = useState(props.userPhone);
  
  const isPro = subscriptionStatus === 'pro';
  const speeds = ['0.75x', '1.0x', '1.25x', '1.5x'];

  useEffect(() => {
    if (!isEditing) {
        setEditedName(props.userName);
        setEditedPhone(props.userPhone);
    }
  }, [props.userName, props.userPhone, isEditing]);

  const handleSaveClick = () => {
    onUpdateUser(editedName, editedPhone);
    setIsEditing(false);
  };
  
  const handleCycleSpeed = () => {
    const currentIndex = speeds.indexOf(props.playbackSpeed);
    const nextIndex = (currentIndex + 1) % speeds.length;
    props.onSetPlaybackSpeed(speeds[nextIndex]);
  };

  return (
    <div className="h-full w-full p-6 bg-black text-white overflow-y-auto space-y-8">
      <ConfirmationModal
        isOpen={callHistoryConfirmOpen}
        onClose={() => setCallHistoryConfirmOpen(false)}
        onConfirm={onClearHistory}
        title="Clear All Call History"
        message="Are you sure you want to delete your entire call history? This is permanent and cannot be undone."
        confirmButtonText="Yes, Clear History"
      />
       <ConfirmationModal
        isOpen={!!personaToDelete}
        onClose={() => setPersonaToDelete(null)}
        onConfirm={() => {
          if (personaToDelete) onDeletePersonality(personaToDelete.id);
          setPersonaToDelete(null);
        }}
        title="Delete Persona"
        message={`Are you sure you want to delete "${personaToDelete?.name}"? This action is permanent.`}
      />
      <LanguageSelectorModal
        isOpen={isLangModalOpen}
        currentLanguage={props.userLanguage}
        onClose={() => setIsLangModalOpen(false)}
        onSelect={(lang) => {
            props.onSetUserLanguage(lang);
            setIsLangModalOpen(false);
        }}
      />
      
      <header className="animate-parallax-rise premium-animation">
        <h1 className="text-3xl font-bold text-white">Settings</h1>
      </header>
      
      <section className="bg-zinc-900/70 backdrop-blur-sm border border-zinc-800 rounded-2xl p-5 animate-parallax-rise premium-animation shadow-lg shadow-black/20" style={{ animationDelay: '100ms' }}>
          <div className="flex items-center">
              <div className="w-14 h-14 bg-zinc-800 rounded-full flex items-center justify-center mr-4 flex-shrink-0 border border-zinc-700">
                  <ProfileIcon className="w-8 h-8 text-zinc-400"/>
              </div>
              <div className="flex-grow">
                  {isEditing ? (
                      <>
                        <input type="text" value={editedName} onChange={(e) => setEditedName(e.target.value)} className="text-lg font-bold bg-zinc-800 border border-zinc-700 rounded-md px-2 py-1 w-full mb-1" placeholder="Name" />
                        <input type="tel" value={editedPhone} onChange={(e) => setEditedPhone(e.target.value)} className="text-sm bg-zinc-800 border border-zinc-700 rounded-md px-2 py-1 w-full" placeholder="No phone number" />
                      </>
                  ) : (
                      <>
                        <div className="flex items-center gap-2">
                            <h2 className="text-lg font-bold">{props.userName}</h2>
                            {isPro && <span className="text-[10px] font-bold bg-yellow-400/80 text-black px-1.5 py-0.5 rounded-md">PRO</span>}
                        </div>
                        <p className="text-sm text-zinc-400">{props.userEmail}</p>
                      </>
                  )}
              </div>
              <div className="flex-shrink-0 ml-4">
                  {isEditing ? (
                       <button onClick={handleSaveClick} className="text-sm font-semibold text-black bg-zinc-300 hover:bg-white px-4 py-2 rounded-lg transition-colors">Save</button>
                  ) : (
                      <button onClick={() => setIsEditing(true)} className="text-sm font-semibold text-white bg-zinc-700 hover:bg-zinc-600 px-4 py-2 rounded-lg transition-colors">Edit</button>
                  )}
              </div>
          </div>
      </section>
      
      {isPro && (
        <SettingsCard title="Account" delay={200}>
            <SettingsCardRow 
                icon={<CreditCardIcon className="w-5 h-5"/>} 
                label="Manage Subscription" 
                isFirst 
                onClick={() => window.open('https://example.com/billing', '_blank')}
            >
                <span className="text-xs">Portal &gt;</span>
            </SettingsCardRow>
        </SettingsCard>
      )}

      <SettingsCard title="Preferences" delay={isPro ? 300 : 200}>
        <div className="divide-y divide-zinc-800">
          <SettingsCardRow icon={<WandIcon className="w-5 h-5"/>} label="AI Voice" isFirst>
            <SegmentedControl options={['Male', 'Female']} selected={props.selectedVoice} onSelect={(opt) => props.onSetSelectedVoice(opt.toLowerCase() as 'male'|'female')} />
          </SettingsCardRow>
          <SettingsCardRow icon={<SpeedIcon className="w-5 h-5"/>} label="Playback Speed" onClick={handleCycleSpeed}>
            <span className="font-medium text-zinc-300 bg-zinc-700/50 px-3 py-1 rounded-md">{props.playbackSpeed}</span>
          </SettingsCardRow>
          <SettingsCardRow icon={<GlobeIcon className="w-5 h-5"/>} label="Language" onClick={() => setIsLangModalOpen(true)}>
              <span className="font-medium text-zinc-300">{props.userLanguage}</span>
          </SettingsCardRow>
        </div>
      </SettingsCard>
      
      <SettingsCard title="Display & Accessibility" delay={isPro ? 400 : 300}>
        <div className="divide-y divide-zinc-800">
          <SettingsCardRow icon={<ThemeIcon className="w-5 h-5"/>} label="Light Mode" isFirst>
            <Toggle checked={props.isLightMode} onChange={props.onToggleTheme} />
          </SettingsCardRow>
          <SettingsCardRow icon={<AccessibilityIcon className="w-5 h-5"/>} label="Reduce Motion">
            <Toggle checked={props.reduceMotion} onChange={props.onSetReduceMotion} />
          </SettingsCardRow>
          <SettingsCardRow icon={<LanguageTrackIcon className="w-5 h-5"/>} label="Auto Language Tracker">
            <Toggle checked={props.autoLanguageTrack} onChange={props.onSetAutoLanguageTrack} />
          </SettingsCardRow>
        </div>
      </SettingsCard>
      
      <SettingsCard title="Manage Personas" delay={isPro ? 500 : 400}>
        <div className="divide-y divide-zinc-800">
          {userPersonalities.length === 0 ? (
              <p className="text-center text-zinc-500 p-4 text-sm">No custom personas created.</p>
          ) : userPersonalities.map((p) => (
              <div key={p.id} className="flex items-center justify-between p-4">
                  <p className="font-medium text-zinc-100">{p.name}</p>
                  <button onClick={() => setPersonaToDelete(p)} className="text-zinc-500 hover:text-red-500 p-2 rounded-full transition-colors"><TrashIcon className="w-5 h-5"/></button>
              </div>
          ))}
        </div>
        <div className="p-2">
            <button 
                onClick={isPro ? onOpenCreator : onShowPricing} 
                className="w-full flex items-center justify-center text-center py-3 text-white/80 hover:text-white hover:bg-white/10 transition-colors font-semibold rounded-lg relative"
            >
                <PlusIcon className="w-5 h-5 mr-2"/> Create New Persona
                {!isPro && <span className="absolute top-1/2 right-3 -translate-y-1/2 text-[10px] font-bold bg-yellow-400/80 text-black px-1.5 py-0.5 rounded-md">PRO</span>}
            </button>
        </div>
      </SettingsCard>
      
      <section className="space-y-3 animate-parallax-rise premium-animation" style={{ animationDelay: `${isPro ? 600 : 500}ms` }}>
         <button 
             onClick={() => setCallHistoryConfirmOpen(true)} 
             className="w-full text-center p-3 font-semibold text-yellow-500 bg-zinc-900/70 border border-zinc-800 rounded-xl hover:bg-yellow-500/10 transition-colors"
         >
             Clear Call History
         </button>
         <button 
             onClick={onLogout} 
             className="w-full text-center p-3 font-semibold text-zinc-400 bg-zinc-900/70 border border-zinc-800 rounded-xl hover:bg-zinc-800/80 transition-colors"
         >
             Logout
         </button>
      </section>
    </div>
  );
};

export default SettingsScreen;