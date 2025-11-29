import React, { useState, useEffect } from 'react';
import { Student, GeminiBulkSession } from '../types.ts';
import { getBulkScheduleSuggestion } from '../services/geminiService.ts';
import { SparklesIcon } from '../constants.tsx';
import { formatDate, formatTime } from '../utils/dateUtils.ts';

interface SchedulePreviewProps {
  sessions: GeminiBulkSession[];
  onConfirm: () => void;
  onCancel: () => void;
  isLoading: boolean;
}

const SchedulePreview: React.FC<SchedulePreviewProps> = ({ sessions, onConfirm, onCancel, isLoading }) => {
  return (
    <>
      <div className="p-6">
        <h4 className="font-semibold text-[var(--color-text-base)] mb-3">Generated Schedule ({sessions.length} sessions)</h4>
        <div className="max-h-60 overflow-y-auto space-y-2 pr-2 bg-[var(--color-input-bg)]/50 p-3 rounded-md border border-[var(--color-border)]">
          {sessions.map((session, index) => (
            <div key={index} className="text-sm bg-[var(--color-surface)] p-2 rounded border border-[var(--color-border)]">
              <p className="font-semibold text-[var(--color-primary-hover)]">{session.subject}</p>
              <p className="text-[var(--color-text-muted)]">{formatDate(session.date)} at {formatTime(session.time)}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="p-6 bg-[var(--color-input-bg)]/50 rounded-b-xl border-t border-[var(--color-border)] flex flex-col sm:flex-row justify-end gap-3">
        <button onClick={onCancel} disabled={isLoading} className="px-4 py-2 bg-[var(--color-input-bg)] text-[var(--color-text-base)] rounded-lg hover:bg-[var(--color-border)] transition-colors disabled:opacity-50">
          Discard & Edit
        </button>
        <button onClick={onConfirm} disabled={isLoading} className="px-4 py-2 bg-[var(--color-success-text-strong)] text-white rounded-lg hover:brightness-90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
          {isLoading ? 'Confirming...' : 'Confirm & Add Schedule'}
        </button>
      </div>
    </>
  );
};

interface AiBulkScheduleModalProps {
  student: Student;
  onClose: () => void;
  onComplete: (sessions: GeminiBulkSession[]) => void;
}

const AiBulkScheduleModal: React.FC<AiBulkScheduleModalProps> = ({ student, onClose, onComplete }) => {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedSessions, setGeneratedSessions] = useState<GeminiBulkSession[] | null>(null);

  const handleGenerate = async () => {
    if (!prompt.trim()) {
        setError("Please describe the student's schedule.");
        return;
    };
    setIsLoading(true);
    setError(null);
    try {
      const suggestions = await getBulkScheduleSuggestion(prompt);
      if (suggestions && suggestions.length > 0) {
        setGeneratedSessions(suggestions);
      } else {
        setError('Could not generate a schedule from the description. Please try being more specific, or skip for now and add sessions manually.');
      }
    } catch (err) {
      console.error(err);
      setError('An AI error occurred. Please check your API key or try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirm = () => {
    if (generatedSessions) {
      onComplete(generatedSessions);
    }
  };

  const handleDiscard = () => {
    setGeneratedSessions(null);
    setError(null);
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isLoading) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose, isLoading]);

  return (
    <div 
      className="fixed inset-0 bg-stone-900 bg-opacity-30 z-40 flex justify-center items-center p-4"
      aria-modal="true"
      role="dialog"
    >
      <div 
        className="bg-[var(--color-surface)] rounded-xl shadow-2xl w-full max-w-lg relative animate-fade-in-up border border-[var(--color-border)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b border-[var(--color-border)] text-center">
            <div className="mx-auto bg-[var(--color-primary-active-bg)] h-12 w-12 flex items-center justify-center rounded-full text-[var(--color-primary-active-text)]">
                <SparklesIcon />
            </div>
            <h3 className="text-xl font-bold text-[var(--color-text-base)] mt-4">Schedule for {student.name}</h3>
            <p className="text-sm text-[var(--color-text-muted)] mt-1">Let AI create the schedule for you!</p>
        </div>

        {generatedSessions ? (
          <SchedulePreview sessions={generatedSessions} onConfirm={handleConfirm} onCancel={handleDiscard} isLoading={isLoading} />
        ) : (
          <>
            <div className="p-6">
                <label htmlFor="schedule-prompt" className="block text-sm font-medium text-[var(--color-text-muted)] mb-2">
                    Describe the student's recurring schedule below.
                </label>
                <textarea
                    id="schedule-prompt"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="e.g., 'Weekly algebra on Tuesdays at 4pm and history every other Friday at 11am.'"
                    rows={4}
                    className="w-full bg-[var(--color-input-bg)] border border-[var(--color-border)] rounded-md px-3 py-2 text-[var(--color-text-base)] placeholder-[var(--color-text-subtle)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                    disabled={isLoading}
                />
                {error && <p className="text-[var(--color-danger-text-strong)] text-sm mt-2">{error}</p>}
            </div>

            <div className="p-6 bg-[var(--color-input-bg)]/50 rounded-b-xl border-t border-[var(--color-border)] flex flex-col sm:flex-row justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isLoading}
                  className="px-4 py-2 bg-[var(--color-input-bg)] text-[var(--color-text-base)] rounded-lg hover:bg-[var(--color-border)] transition-colors disabled:opacity-50"
                >
                  Skip for Now
                </button>
                <button
                  type="button"
                  onClick={handleGenerate}
                  disabled={isLoading}
                  className="px-4 py-2 bg-[var(--color-primary)] text-[var(--color-primary-text)] rounded-lg hover:bg-[var(--color-primary-hover)] transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Generating...</span>
                    </>
                  ) : (
                    'Generate Schedule'
                  )}
                </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AiBulkScheduleModal;
