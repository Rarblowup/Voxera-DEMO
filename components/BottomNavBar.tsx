
import React from 'react';
import { AppScreen } from '../types';
import { HomeIcon, AnalyticsIcon, SettingsIcon } from './icons';

interface BottomNavBarProps {
  activeScreen: AppScreen;
  onNavigate: (screen: AppScreen) => void;
}

const NavItem: React.FC<{
  label: string;
  Icon: React.ElementType;
  isActive: boolean;
  onClick: () => void;
}> = ({ label, Icon, isActive, onClick }) => {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center justify-center w-full h-full transition-colors duration-300 ${isActive ? 'text-white' : 'text-gray-500 hover:text-white'}`}
      aria-label={`Go to ${label}`}
    >
      <Icon className={`w-6 h-6 mb-1 transition-all duration-300 ${isActive ? 'transform scale-110' : ''}`} />
      <span
        className={`text-xs transition-opacity duration-300 ${isActive ? 'opacity-100' : 'opacity-0'}`}
        style={{ textShadow: isActive ? '0 0 5px rgba(255,255,255,0.7)' : 'none' }}
      >
        {label}
      </span>
    </button>
  );
};

const BottomNavBar: React.FC<BottomNavBarProps> = ({ activeScreen, onNavigate }) => {
  return (
    <nav className="flex-shrink-0 h-20 bg-black border-t border-zinc-800 shadow-2xl shadow-black/50">
      <div className="flex justify-around items-center h-full max-w-md mx-auto">
        <NavItem
          label="Home"
          Icon={HomeIcon}
          isActive={activeScreen === 'dashboard'}
          onClick={() => onNavigate('dashboard')}
        />
        <NavItem
          label="Analytics"
          Icon={AnalyticsIcon}
          isActive={activeScreen === 'analytics'}
          onClick={() => onNavigate('analytics')}
        />
        <NavItem
          label="Settings"
          Icon={SettingsIcon}
          isActive={activeScreen === 'settings'}
          onClick={() => onNavigate('settings')}
        />
      </div>
    </nav>
  );
};

export default BottomNavBar;
