import React, { useRef } from 'react';
import { CloudArrowUpIcon, CloudArrowDownIcon } from '../constants.tsx';
import { useTheme } from '../contexts/ThemeContext.tsx';
import { Theme } from '../types.ts';

interface SettingsPageProps {
  onExport: () => void;
  onImport: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onClearAllData: () => void;
  defaultSubject: string;
  setDefaultSubject: (subject: string) => void;
}

const SettingsPage: React.FC<SettingsPageProps> = ({ onExport, onImport, onClearAllData, defaultSubject, setDefaultSubject }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { theme, setTheme } = useTheme();

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const getThemeLabel = (theme: Theme) => {
    if (theme === 'rosegold') return 'Rose Gold';
    if (theme === 'winter') return 'Winter';
    return theme.charAt(0).toUpperCase() + theme.slice(1);
  }

  return (
    <div className="bg-[var(--color-surface)] rounded-xl shadow-sm border border-[var(--color-border)] p-6 animate-fade-in-up max-w-3xl mx-auto">
      <h2 className="text-3xl font-bold text-[var(--color-text-base)] mb-6">Settings & Data Management</h2>
      
      <div className="space-y-8">

        {/* Preferences Section */}
        <div className="bg-[var(--color-surface-alt)] p-6 rounded-lg border border-[var(--color-border)]">
          <h3 className="text-xl font-semibold text-[var(--color-primary-hover)] mb-4">Preferences</h3>
          <div className="space-y-6">
            {/* Theme Selector */}
            <div>
              <label className="block text-sm font-medium text-[var(--color-text-muted)] mb-3">
                Appearance
              </label>
              <fieldset>
                <legend className="sr-only">Theme selection</legend>
                <div className="flex flex-wrap gap-x-6 gap-y-3">
                  {(['rosegold', 'forest', 'winter'] as Theme[]).map((themeOption) => (
                    <div key={themeOption} className="flex items-center">
                      <input
                        type="radio"
                        id={`theme-${themeOption}`}
                        name="theme"
                        value={themeOption}
                        checked={theme === themeOption}
                        onChange={() => setTheme(themeOption)}
                        className="h-4 w-4 focus:ring-[var(--color-primary-hover)] text-[var(--color-primary)] border-[var(--color-border)]"
                      />
                      <label htmlFor={`theme-${themeOption}`} className="ml-2 block text-sm font-medium text-[var(--color-text-base)]">
                        {getThemeLabel(themeOption)}
                      </label>
                    </div>
                  ))}
                </div>
              </fieldset>
            </div>
            {/* Default Subject */}
            <div>
              <label htmlFor="default-subject" className="block text-sm font-medium text-[var(--color-text-muted)] mb-1">
                Default Session Subject
              </label>
              <input
                type="text"
                id="default-subject"
                value={defaultSubject}
                onChange={(e) => setDefaultSubject(e.target.value)}
                placeholder="e.g., English"
                className="w-full max-w-xs bg-[var(--color-input-bg)] border border-[var(--color-border)] rounded-md px-3 py-2 text-[var(--color-text-base)] placeholder-[var(--color-text-subtle)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
              />
              <p className="text-xs text-[var(--color-text-subtle)] mt-2">
                This subject will be used if you create a session without specifying one.
              </p>
            </div>
          </div>
        </div>

        {/* Data Sync Explanation */}
        <div className="bg-[var(--color-surface-alt)] p-6 rounded-lg border border-[var(--color-border)]">
          <h3 className="text-xl font-semibold text-[var(--color-primary-hover)] mb-2">Cloud Sync & Data Privacy</h3>
          <p className="text-[var(--color-text-muted)] mb-4">
            This application is designed to be 100% private. All your data is stored securely on your device and is never sent to a third-party server. This means you don't need an account and your data remains yours.
          </p>
          <p className="text-[var(--color-text-muted)]">
            To sync data across your devices (e.g., from your laptop to your phone), you can use your personal cloud storage (like iCloud, Google Drive, or Dropbox) as a bridge. Follow the simple steps below.
          </p>
        </div>

        {/* How to Sync */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Step 1: Export */}
          <div className="bg-[var(--color-surface-alt)] p-6 rounded-lg border border-[var(--color-border)] flex flex-col">
            <div className="flex items-center gap-3 mb-3">
              <div className="flex-shrink-0 bg-[var(--color-primary-active-bg)] text-[var(--color-primary-active-text)] rounded-full h-10 w-10 flex items-center justify-center">
                <CloudArrowUpIcon />
              </div>
              <div>
                <h4 className="text-lg font-semibold text-[var(--color-text-base)]">Step 1: Export from Device A</h4>
                <p className="text-sm text-[var(--color-text-muted)]">Save your current data to a file.</p>
              </div>
            </div>
            <p className="text-[var(--color-text-muted)] mb-4 flex-grow">
              Click the button below to download a backup file (`tutor_schedule_data.json`). Save this file to your personal cloud drive.
            </p>
            <button
              onClick={onExport}
              className="w-full px-4 py-2 bg-[var(--color-primary)] text-[var(--color-primary-text)] rounded-lg hover:bg-[var(--color-primary-hover)] transition-colors font-semibold"
            >
              Export Data
            </button>
          </div>

          {/* Step 2: Import */}
          <div className="bg-[var(--color-surface-alt)] p-6 rounded-lg border border-[var(--color-border)] flex flex-col">
            <div className="flex items-center gap-3 mb-3">
              <div className="flex-shrink-0 bg-[var(--color-primary-active-bg)] text-[var(--color-primary-active-text)] rounded-full h-10 w-10 flex items-center justify-center">
                <CloudArrowDownIcon />
              </div>
              <div>
                <h4 className="text-lg font-semibold text-[var(--color-text-base)]">Step 2: Import to Device B</h4>
                <p className="text-sm text-[var(--color-text-muted)]">Load the backup file here.</p>
              </div>
            </div>
            <p className="text-[var(--color-text-muted)] mb-4 flex-grow">
              On your second device, open this app and click the button below. Select the file you just saved to your cloud drive.
            </p>
            <input
              type="file"
              ref={fileInputRef}
              onChange={onImport}
              className="hidden"
              accept="application/json"
            />
            <button
              onClick={handleImportClick}
              className="w-full px-4 py-2 bg-[var(--color-input-bg)] text-[var(--color-text-base)] rounded-lg hover:bg-[var(--color-border)] transition-colors font-semibold"
            >
              Import Data
            </button>
          </div>
        </div>

        {/* Clear Data Section */}
        <div className="bg-[var(--color-danger-bg)] p-6 rounded-lg border border-[var(--color-danger-border)]">
          <h3 className="text-xl font-semibold text-[var(--color-danger-text)] mb-2">Danger Zone</h3>
          <p className="text-[var(--color-danger-text)] mb-4">
            Permanently delete all data from this application on this device. This action cannot be undone and is not recoverable.
          </p>
          <button
            onClick={onClearAllData}
            className="px-4 py-2 bg-[var(--color-danger-text-strong)] text-white rounded-lg hover:bg-red-600 transition-colors font-semibold"
          >
            Clear All Data
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
