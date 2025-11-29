import React, { useState, useEffect } from 'react';
import { Session, GeminiScheduleSuggestion } from '../types.ts';
import { getTodayDateString, addWeeks } from '../utils/dateUtils.ts';
import SmartScheduler from './SmartScheduler.tsx';

interface AddSessionModalProps {
  onClose: () => void;
  onAddSessions?: (sessions: Omit<Session, 'id' | 'studentId'>[]) => void;
  sessionToEdit?: Session | null;
  onUpdateSession?: (session: Session) => void;
  defaultSubject: string;
}

const AddSessionModal: React.FC<AddSessionModalProps> = ({ onClose, onAddSessions, sessionToEdit, onUpdateSession, defaultSubject }) => {
  const isEditMode = !!sessionToEdit;
  
  const [date, setDate] = useState(getTodayDateString());
  const [time, setTime] = useState('16:00');
  const [subject, setSubject] = useState('');
  const [notes, setNotes] = useState('');
  const [isWeekly, setIsWeekly] = useState(false);

  useEffect(() => {
    if (isEditMode && sessionToEdit) {
      setDate(sessionToEdit.date);
      setTime(sessionToEdit.time);
      setSubject(sessionToEdit.subject);
      setNotes(sessionToEdit.notes || '');
    }
  }, [isEditMode, sessionToEdit]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const finalSubject = subject.trim() || defaultSubject;

    if (isEditMode && onUpdateSession && sessionToEdit) {
        onUpdateSession({ ...sessionToEdit, date, time, subject: finalSubject, notes });
    } else if (onAddSessions) {
      const baseSession = { date, time, subject: finalSubject, notes };
      let sessionsToAdd: Omit<Session, 'id' | 'studentId'>[] = [baseSession];

      if (isWeekly) {
        sessionsToAdd = Array.from({ length: 8 }, (_, i) => ({
          ...baseSession,
          date: addWeeks(date, i),
        }));
      }
      onAddSessions(sessionsToAdd);
    }
  };

  const handleSuggestion = (suggestion: GeminiScheduleSuggestion) => {
    if (suggestion.date) setDate(suggestion.date);
    if (suggestion.time) setTime(suggestion.time);
    if (suggestion.subject) setSubject(suggestion.subject);
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  return (
    <div 
      className="fixed inset-0 bg-stone-900 bg-opacity-30 z-40 flex justify-center items-center p-4"
      aria-modal="true"
      role="dialog"
      onClick={onClose}
    >
      <div 
        className="bg-[var(--color-surface)] rounded-xl shadow-2xl w-full max-w-lg relative animate-fade-in-up border border-[var(--color-border)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b border-[var(--color-border)]">
            <h3 className="text-xl font-bold text-[var(--color-text-base)]">{isEditMode ? 'Edit Session' : 'Add New Session'}</h3>
        </div>

        {!isEditMode && (
            <div className="p-6">
                <SmartScheduler onSuggestion={handleSuggestion} />
            </div>
        )}

        <div className={`p-6 ${!isEditMode ? 'border-t border-[var(--color-border)]' : ''}`}>
            <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                <label htmlFor="date" className="block text-sm font-medium text-[var(--color-text-muted)] mb-1">Date</label>
                <input
                    type="date"
                    id="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                    className="w-full bg-[var(--color-input-bg)] border border-[var(--color-border)] rounded-md px-3 py-2 text-[var(--color-text-base)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                />
                </div>
                <div>
                <label htmlFor="time" className="block text-sm font-medium text-[var(--color-text-muted)] mb-1">Time</label>
                <input
                    type="time"
                    id="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    required
                    className="w-full bg-[var(--color-input-bg)] border border-[var(--color-border)] rounded-md px-3 py-2 text-[var(--color-text-base)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                />
                </div>
            </div>
            <div>
                <label htmlFor="subject" className="block text-sm font-medium text-[var(--color-text-muted)] mb-1">Subject (Optional)</label>
                <input
                type="text"
                id="subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g., Algebra II"
                className="w-full bg-[var(--color-input-bg)] border border-[var(--color-border)] rounded-md px-3 py-2 text-[var(--color-text-base)] placeholder-[var(--color-text-subtle)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                />
            </div>
            <div>
                <label htmlFor="notes" className="block text-sm font-medium text-[var(--color-text-muted)] mb-1">Notes (Optional)</label>
                <textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g., Focus on chapter 5"
                rows={3}
                className="w-full bg-[var(--color-input-bg)] border border-[var(--color-border)] rounded-md px-3 py-2 text-[var(--color-text-base)] placeholder-[var(--color-text-subtle)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                />
            </div>
            {!isEditMode && (
                <div className="flex items-center">
                    <input
                        id="weekly"
                        type="checkbox"
                        checked={isWeekly}
                        onChange={(e) => setIsWeekly(e.target.checked)}
                        className="h-4 w-4 rounded border-[var(--color-border)] bg-[var(--color-input-bg)] text-[var(--color-primary)] focus:ring-[var(--color-primary-hover)]"
                    />
                    <label htmlFor="weekly" className="ml-2 block text-sm text-[var(--color-text-muted)]">
                        Repeat weekly for 8 weeks
                    </label>
                </div>
            )}
            <div className="flex justify-end gap-4 pt-4">
                <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-[var(--color-input-bg)] text-[var(--color-text-base)] rounded-lg hover:bg-[var(--color-border)] transition-colors"
                >
                Cancel
                </button>
                <button
                type="submit"
                className="px-4 py-2 bg-[var(--color-primary)] text-[var(--color-primary-text)] rounded-lg hover:bg-[var(--color-primary-hover)] transition-colors"
                >
                {isEditMode ? 'Update Session' : (isWeekly ? 'Add 8 Sessions' : 'Add Session')}
                </button>
            </div>
            </form>
        </div>
      </div>
    </div>
  );
};

export default AddSessionModal;
