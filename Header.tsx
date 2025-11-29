import React from 'react';
import { ViewState } from '../types.ts';
import { SettingsIcon } from '../constants.tsx';

interface HeaderProps {
  currentView: ViewState;
  setCurrentView: (view: ViewState) => void;
}

const Header: React.FC<HeaderProps> = ({ currentView, setCurrentView }) => {
  const navItemClasses = "px-3 py-2 rounded-md text-sm font-medium transition-colors";
  const activeClasses = "bg-[var(--color-primary-active-bg)] text-[var(--color-primary-active-text)] font-semibold";
  const inactiveClasses = "text-[var(--color-text-muted)] hover:bg-[var(--color-primary-active-bg)]/50 hover:text-[var(--color-primary-active-text)]";

  return (
    <header className="bg-[var(--color-bg)]/80 backdrop-blur-sm sticky top-0 z-30 border-b border-[var(--color-border)]">
      <div className="container mx-auto px-4 sm:px-6 lg:p-8 max-w-7xl">
        <div className="flex items-center justify-between h-16">
          <h1 className="text-2xl font-bold text-[var(--color-text-base)] tracking-tight cursor-pointer" onClick={() => setCurrentView({ page: 'dashboard' })}>
            Tutor Schedule <span className="text-[var(--color-primary)]">Pro</span>
          </h1>
          <div className="flex items-center gap-2">
            <nav className="flex items-center space-x-1 sm:space-x-2">
              <button onClick={() => setCurrentView({ page: 'dashboard' })} className={`${navItemClasses} ${currentView.page === 'dashboard' ? activeClasses : inactiveClasses}`}>Dashboard</button>
              <button onClick={() => setCurrentView({ page: 'schedule' })} className={`${navItemClasses} ${currentView.page === 'schedule' || currentView.page === 'student' ? activeClasses : inactiveClasses}`}>Schedule</button>
              <button onClick={() => setCurrentView({ page: 'weekly' })} className={`${navItemClasses} ${currentView.page === 'weekly' ? activeClasses : inactiveClasses}`}>Weekly</button>
              <button onClick={() => setCurrentView({ page: 'payments' })} className={`${navItemClasses} ${currentView.page === 'payments' ? activeClasses : inactiveClasses}`}>Payments</button>
            </nav>
            <button onClick={() => setCurrentView({ page: 'settings' })} className={`p-2 rounded-full ${currentView.page === 'settings' ? 'bg-[var(--color-primary-active-bg)] text-[var(--color-primary-active-text)]' : 'text-[var(--color-text-muted)] hover:bg-[var(--color-primary-active-bg)]/50 hover:text-[var(--color-primary-active-text)]'}`} aria-label="Settings">
              <SettingsIcon />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
