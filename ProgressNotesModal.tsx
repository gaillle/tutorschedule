import React, { useState, useEffect, useCallback } from 'react';
import { Session } from '../types.ts';
import { formatDate } from '../utils/dateUtils.ts';
import { PaperClipIcon, TrashIcon } from '../constants.tsx';

interface ProgressNotesModalProps {
  session: Session;
  onSave: (updatedSession: Session) => void;
  onClose: () => void;
}

const ProgressNotesModal: React.FC<ProgressNotesModalProps> = ({ session, onSave, onClose }) => {
  const [notes, setNotes] = useState(session.progressNotes || '');
  const [attachedFile, setAttachedFile] = useState(session.attachedFile || null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (file: File | null) => {
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        alert("File is too large. Please keep attachments under 5MB.");
        return;
      }
      const reader = new FileReader();
      reader.onload = (e) => {
        setAttachedFile({
          name: file.name,
          type: file.type,
          data: e.target?.result as string,
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  }, []);

  const handleSave = () => {
    onSave({ ...session, progressNotes: notes, attachedFile: attachedFile || undefined });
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
            <h3 className="text-xl font-bold text-[var(--color-text-base)]">Lesson Plan & Notes</h3>
            <p className="text-sm text-[var(--color-text-muted)]">For {session.subject} on {formatDate(session.date)}</p>
        </div>

        <div className="p-6 space-y-4">
            <div>
              <label htmlFor="progress-notes" className="block text-sm font-medium text-[var(--color-text-muted)] mb-2">
                  Lesson Content
              </label>
              <textarea
                  id="progress-notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Enter lesson topics, materials, or a post-session summary..."
                  rows={6}
                  className="w-full bg-[var(--color-input-bg)] border border-[var(--color-border)] rounded-md px-3 py-2 text-[var(--color-text-base)] placeholder-[var(--color-text-subtle)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--color-text-muted)] mb-2">Attach File (Optional)</label>
              {!attachedFile ? (
                <div 
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${isDragging ? 'border-[var(--color-primary-hover)] bg-[var(--color-surface-alt)]' : 'border-[var(--color-border)] hover:border-[var(--color-text-subtle)]'}`}
                  onClick={() => document.getElementById('file-upload')?.click()}
                >
                  <input type="file" id="file-upload" className="hidden" onChange={(e) => handleFileChange(e.target.files ? e.target.files[0] : null)} />
                  <PaperClipIcon className="mx-auto h-8 w-8 text-[var(--color-text-subtle)]" />
                  <p className="mt-2 text-sm text-[var(--color-text-muted)]">Drag & drop a file or <span className="font-semibold text-[var(--color-primary-hover)]">click to browse</span></p>
                  <p className="text-xs text-[var(--color-text-subtle)] mt-1">Max file size: 5MB</p>
                </div>
              ) : (
                <div className="bg-[var(--color-input-bg)] p-3 rounded-lg flex items-center justify-between border border-[var(--color-border)]">
                  <div className="flex items-center gap-2 overflow-hidden">
                    <PaperClipIcon className="h-5 w-5 text-[var(--color-text-muted)] flex-shrink-0" />
                    <p className="text-sm text-[var(--color-text-base)] truncate">{attachedFile.name}</p>
                  </div>
                  <button onClick={() => setAttachedFile(null)} className="p-1 text-[var(--color-text-muted)] hover:text-[var(--color-danger-text-strong)] rounded-full transition-colors">
                    <TrashIcon />
                  </button>
                </div>
              )}
            </div>
        </div>

        <div className="p-6 bg-[var(--color-input-bg)]/50 rounded-b-xl border-t border-[var(--color-border)] flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-[var(--color-input-bg)] text-[var(--color-text-base)] rounded-lg hover:bg-[var(--color-border)] transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-4 py-2 bg-[var(--color-primary)] text-[var(--color-primary-text)] rounded-lg hover:bg-[var(--color-primary-hover)] transition-colors"
            >
              Save Notes
            </button>
        </div>
      </div>
    </div>
  );
};

export default ProgressNotesModal;
