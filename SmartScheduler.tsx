import React, { useState } from 'react';
import { getScheduleSuggestion } from '../services/geminiService.ts';
import { GeminiScheduleSuggestion } from '../types.ts';
import { SparklesIcon } from '../constants.tsx';

interface SmartSchedulerProps {
  onSuggestion: (suggestion: GeminiScheduleSuggestion) => void;
}

const SmartScheduler: React.FC<SmartSchedulerProps> = ({ onSuggestion }) => {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSmartAdd = async () => {
    if (!prompt.trim()) return;
    setIsLoading(true);
    setError(null);
    try {
      const suggestion = await getScheduleSuggestion(prompt);
      if (suggestion) {
        onSuggestion(suggestion);
        setPrompt(''); // Clear prompt on success
      } else {
        setError('Could not understand the schedule details. Please try a different phrasing.');
      }
    } catch (err) {
      console.error(err);
      setError('Failed to get suggestion. Please check your API key and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-[var(--color-surface-alt)] p-4 rounded-lg border border-[var(--color-border)]">
      <label htmlFor="smart-prompt" className="flex items-center gap-2 text-md font-medium text-[var(--color-primary-hover)] mb-2">
        <SparklesIcon />
        AI Smart Scheduling
      </label>
      <p className="text-sm text-[var(--color-text-muted)] mb-3">
        Type a phrase like "Math session next Tuesday at 4pm" and let AI fill the form.
      </p>
      <div className="flex gap-2">
        <input
          id="smart-prompt"
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSmartAdd()}
          placeholder="Enter a scheduling command..."
          className="flex-grow bg-[var(--color-surface)] border border-[var(--color-border)] rounded-md px-3 py-2 text-[var(--color-text-base)] placeholder-[var(--color-text-subtle)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
          disabled={isLoading}
        />
        <button
          onClick={handleSmartAdd}
          className="bg-[var(--color-primary)] text-[var(--color-primary-text)] px-4 py-2 rounded-md hover:bg-[var(--color-primary-hover)] transition-colors flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={isLoading || !prompt.trim()}
          aria-label="Get AI suggestion"
        >
          {isLoading ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          ) : (
            'Suggest'
          )}
        </button>
      </div>
      {error && <p className="text-[var(--color-danger-text-strong)] text-sm mt-2">{error}</p>}
    </div>
  );
};

export default SmartScheduler;
