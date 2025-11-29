import React, { useState, useEffect } from 'react';
import { Payment, Student, Currency } from '../types.ts';
import { getTodayDateString } from '../utils/dateUtils.ts';

interface AddPaymentModalProps {
  students: Student[];
  onClose: () => void;
  onAddPayment: (payment: Omit<Payment, 'id'>) => void;
}

const AddPaymentModal: React.FC<AddPaymentModalProps> = ({ students, onClose, onAddPayment }) => {
  const [studentId, setStudentId] = useState(students[0]?.id || '');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(getTodayDateString());
  const [notes, setNotes] = useState('');
  const [currency, setCurrency] = useState<Currency>('HKD');

  useEffect(() => {
    const selectedStudent = students.find(s => s.id === studentId);
    setCurrency(selectedStudent?.tuitionCurrency || 'HKD');
  }, [studentId, students]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = parseFloat(amount);
    if (studentId && !isNaN(numericAmount) && numericAmount > 0) {
      onAddPayment({
        studentId,
        amount: numericAmount,
        currency,
        status: 'Pending',
        notes,
      });
    }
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
            <h3 className="text-xl font-bold text-[var(--color-text-base)]">Log New Payment</h3>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label htmlFor="studentId" className="block text-sm font-medium text-[var(--color-text-muted)] mb-1">Student</label>
            <select
              id="studentId"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              required
              className="w-full bg-[var(--color-input-bg)] border border-[var(--color-border)] rounded-md px-3 py-2 text-[var(--color-text-base)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
            >
              {students.map(student => (
                <option key={student.id} value={student.id}>{student.name}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="amount" className="block text-sm font-medium text-[var(--color-text-muted)] mb-1">Amount</label>
              <input
                type="number"
                id="amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="500.00"
                required
                min="0.01"
                step="0.01"
                className="w-full bg-[var(--color-input-bg)] border border-[var(--color-border)] rounded-md px-3 py-2 text-[var(--color-text-base)] placeholder-[var(--color-text-subtle)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
              />
            </div>
            <div>
                <label htmlFor="currency" className="block text-sm font-medium text-[var(--color-text-muted)] mb-1">Currency</label>
                <select
                    id="currency"
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value as Currency)}
                    className="w-full bg-[var(--color-input-bg)] border border-[var(--color-border)] rounded-md px-3 py-2 text-[var(--color-text-base)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                >
                    <option value="HKD">HKD</option>
                    <option value="RMB">RMB</option>
                </select>
            </div>
          </div>
           <div>
              <label htmlFor="date" className="block text-sm font-medium text-[var(--color-text-muted)] mb-1">Payment Date</label>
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
            <label htmlFor="notes" className="block text-sm font-medium text-[var(--color-text-muted)] mb-1">Notes (Optional)</label>
            <textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Payment for 4 sessions in May"
              rows={3}
              className="w-full bg-[var(--color-input-bg)] border border-[var(--color-border)] rounded-md px-3 py-2 text-[var(--color-text-base)] placeholder-[var(--color-text-subtle)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
            />
          </div>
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
              className="px-4 py-2 bg-[var(--color-primary)] text-[var(--color-primary-text)] rounded-lg hover:bg-[var(--color-primary-hover)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={!studentId || !amount}
            >
              Add Payment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddPaymentModal;
