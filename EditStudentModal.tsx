import React, { useState, useEffect } from 'react';
import { Student, Currency } from '../types.ts';

interface EditStudentModalProps {
  student: Student;
  onSave: (updatedStudent: Student) => void;
  onClose: () => void;
}

const EditStudentModal: React.FC<EditStudentModalProps> = ({ student, onSave, onClose }) => {
  const [name, setName] = useState(student.name);
  const [tuitionRate, setTuitionRate] = useState(student.tuitionRate || '');
  const [tuitionCurrency, setTuitionCurrency] = useState<Currency>(student.tuitionCurrency || 'HKD');
  const [school, setSchool] = useState(student.school || '');
  const [goals, setGoals] = useState(student.goals || '');

  const handleSave = () => {
    onSave({
      ...student,
      name,
      tuitionRate: Number(tuitionRate) || undefined,
      tuitionCurrency,
      school,
      goals,
    });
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
            <h3 className="text-xl font-bold text-[var(--color-text-base)]">Edit Profile for {student.name}</h3>
        </div>

        <div className="p-6 space-y-4">
            <div>
              <label htmlFor="student-name" className="block text-sm font-medium text-[var(--color-text-muted)] mb-1">Name</label>
              <input
                  type="text"
                  id="student-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full bg-[var(--color-input-bg)] border border-[var(--color-border)] rounded-md px-3 py-2 text-[var(--color-text-base)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                    <label htmlFor="tuition-rate" className="block text-sm font-medium text-[var(--color-text-muted)] mb-1">Tuition Rate (/hr)</label>
                    <input
                        type="number"
                        id="tuition-rate"
                        value={tuitionRate}
                        onChange={(e) => setTuitionRate(e.target.value)}
                        placeholder="e.g., 500"
                        className="w-full bg-[var(--color-input-bg)] border border-[var(--color-border)] rounded-md px-3 py-2 text-[var(--color-text-base)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                    />
                </div>
                <div>
                    <label htmlFor="tuition-currency" className="block text-sm font-medium text-[var(--color-text-muted)] mb-1">Currency</label>
                    <select
                        id="tuition-currency"
                        value={tuitionCurrency}
                        onChange={(e) => setTuitionCurrency(e.target.value as Currency)}
                        className="w-full bg-[var(--color-input-bg)] border border-[var(--color-border)] rounded-md px-3 py-2 text-[var(--color-text-base)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                    >
                        <option value="HKD">HKD</option>
                        <option value="RMB">RMB</option>
                    </select>
                </div>
            </div>
            <div>
                <label htmlFor="school" className="block text-sm font-medium text-[var(--color-text-muted)] mb-1">School</label>
                <input
                    type="text"
                    id="school"
                    value={school}
                    onChange={(e) => setSchool(e.target.value)}
                    placeholder="e.g., Northwood High"
                    className="w-full bg-[var(--color-input-bg)] border border-[var(--color-border)] rounded-md px-3 py-2 text-[var(--color-text-base)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                />
            </div>
            <div>
              <label htmlFor="goals" className="block text-sm font-medium text-[var(--color-text-muted)] mb-1">Goals</label>
              <textarea
                  id="goals"
                  value={goals}
                  onChange={(e) => setGoals(e.target.value)}
                  placeholder="e.g., Improve SAT math score to 750, finish college applications..."
                  rows={4}
                  className="w-full bg-[var(--color-input-bg)] border border-[var(--color-border)] rounded-md px-3 py-2 text-[var(--color-text-base)] placeholder-[var(--color-text-subtle)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
              />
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
              Save Profile
            </button>
        </div>
      </div>
    </div>
  );
};

export default EditStudentModal;
