import React, { useState, useMemo } from 'react';
import { Student, Payment, PaymentStatus, Currency } from '../types.ts';
import { formatDate } from '../utils/dateUtils.ts';
import { formatCurrency } from '../utils/currencyUtils.ts';
import AddPaymentModal from './AddPaymentModal.tsx';
import { AddIcon, TrashIcon } from '../constants.tsx';

interface PaymentsPageProps {
  students: Student[];
  payments: Payment[];
  onAddPayment: (payment: Omit<Payment, 'id'>) => void;
  onUpdatePaymentStatus: (paymentId: string, status: PaymentStatus) => void;
  onDeletePayment: (paymentId: string) => void;
}

const PaymentsPage: React.FC<PaymentsPageProps> = ({ students, payments, onAddPayment, onUpdatePaymentStatus, onDeletePayment }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const financialSummary = useMemo(() => {
    const summary = {
      revenue: { HKD: 0, RMB: 0 },
      outstanding: { HKD: 0, RMB: 0 },
    };
    payments.forEach(p => {
      if (p.status === 'Paid') {
        summary.revenue[p.currency] += p.amount;
      } else {
        summary.outstanding[p.currency] += p.amount;
      }
    });
    return summary;
  }, [payments]);

  const paymentsByStudent = useMemo(() => {
    const grouped: { [key: string]: { student: Student; payments: Payment[]; totalOwed: { [key in Currency]?: number } } } = {};
    
    students.forEach(student => {
      const studentPayments = payments.filter(p => p.studentId === student.id);
      const totalOwed: { [key in Currency]?: number } = {};
      
      const owedHKD = studentPayments.filter(p => p.status === 'Pending' && p.currency === 'HKD').reduce((sum, p) => sum + p.amount, 0);
      if (owedHKD > 0) totalOwed.HKD = owedHKD;

      const owedRMB = studentPayments.filter(p => p.status === 'Pending' && p.currency === 'RMB').reduce((sum, p) => sum + p.amount, 0);
      if (owedRMB > 0) totalOwed.RMB = owedRMB;
      
      grouped[student.id] = {
        student,
        payments: studentPayments.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
        totalOwed,
      };
    });
    return Object.values(grouped).sort((a, b) => a.student.name.localeCompare(b.student.name));
  }, [students, payments]);

  const handleAddPayment = (paymentData: Omit<Payment, 'id'>) => {
    onAddPayment(paymentData);
    setIsModalOpen(false);
  };

  const OwedDisplay = ({ owed }: { owed: { [key in Currency]?: number } }) => {
    const parts = (Object.keys(owed) as Currency[]).map(curr => formatCurrency(owed[curr]!, curr));
    if (parts.length === 0) return null;
    return <p className="text-sm text-[var(--color-warning-text)] font-semibold">Owes: {parts.join(', ')}</p>;
  };

  return (
    <>
      <div className="bg-[var(--color-surface)] rounded-xl shadow-sm border border-[var(--color-border)] p-6 animate-fade-in-up">
        <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
          <h2 className="text-3xl font-bold text-[var(--color-text-base)]">Payments</h2>
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-[var(--color-primary)] text-[var(--color-primary-text)] px-4 py-2 rounded-lg hover:bg-[var(--color-primary-hover)] transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={students.length === 0}
          >
            <AddIcon />
            <span>New Payment</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 text-center">
            <div className="bg-[var(--color-success-bg)] p-4 rounded-lg border border-[var(--color-success-border)]">
                <p className="text-sm text-[var(--color-success-text)]">Revenue (HKD)</p>
                <p className="text-2xl font-bold text-[var(--color-success-text-strong)]">{formatCurrency(financialSummary.revenue.HKD, 'HKD')}</p>
            </div>
            <div className="bg-[var(--color-warning-bg)] p-4 rounded-lg border border-[var(--color-warning-border)]">
                <p className="text-sm text-[var(--color-warning-text)]">Outstanding (HKD)</p>
                <p className="text-2xl font-bold text-[var(--color-warning-text-strong)]">{formatCurrency(financialSummary.outstanding.HKD, 'HKD')}</p>
            </div>
            <div className="bg-[var(--color-success-bg)] p-4 rounded-lg border border-[var(--color-success-border)]">
                <p className="text-sm text-[var(--color-success-text)]">Revenue (RMB)</p>
                <p className="text-2xl font-bold text-[var(--color-success-text-strong)]">{formatCurrency(financialSummary.revenue.RMB, 'RMB')}</p>
            </div>
            <div className="bg-[var(--color-warning-bg)] p-4 rounded-lg border border-[var(--color-warning-border)]">
                <p className="text-sm text-[var(--color-warning-text)]">Outstanding (RMB)</p>
                <p className="text-2xl font-bold text-[var(--color-warning-text-strong)]">{formatCurrency(financialSummary.outstanding.RMB, 'RMB')}</p>
            </div>
        </div>

        <div className="space-y-6">
          {students.length > 0 ? (
            paymentsByStudent.map(({ student, payments, totalOwed }) => (
              <div key={student.id} className="bg-[var(--color-surface-alt)] p-4 rounded-lg border border-[var(--color-border)]">
                <div className="flex justify-between items-baseline mb-3">
                    <h3 className="text-xl font-semibold text-[var(--color-primary-hover)]">{student.name}</h3>
                    <OwedDisplay owed={totalOwed} />
                </div>
                {payments.length > 0 ? (
                  <ul className="space-y-2">
                    {payments.map(payment => (
                      <li key={payment.id} className="flex flex-wrap justify-between items-center bg-[var(--color-surface)]/50 p-3 rounded-md gap-2 border border-[var(--color-border)]">
                        <div className="flex-1 min-w-[150px]">
                          <p className="font-semibold text-[var(--color-text-base)]">{formatCurrency(payment.amount, payment.currency)}</p>
                          <p className="text-sm text-[var(--color-text-muted)]">{formatDate(payment.date)}</p>
                          {payment.notes && <p className="text-xs text-[var(--color-text-muted)] italic mt-1">{payment.notes}</p>}
                        </div>
                        <div className="flex items-center gap-2 sm:gap-4">
                          <span className={`px-2 py-1 text-xs font-semibold rounded-full ${payment.status === 'Paid' ? 'bg-[var(--color-success-border)] text-[var(--color-success-text)]' : 'bg-[var(--color-warning-border)] text-[var(--color-warning-text)]'}`}>
                            {payment.status}
                          </span>
                          {payment.status === 'Pending' && (
                            <button 
                              onClick={() => onUpdatePaymentStatus(payment.id, 'Paid')}
                              className="text-sm bg-[var(--color-success-text-strong)] text-white px-3 py-1 rounded-md hover:brightness-90 transition-colors"
                            >
                              Mark Paid
                            </button>
                          )}
                          <button
                            onClick={() => { if(window.confirm('Are you sure you want to delete this payment record?')) onDeletePayment(payment.id) }}
                            className="text-[var(--color-text-subtle)] hover:text-[var(--color-danger-text-strong)] transition-colors p-1 rounded-full"
                            aria-label="Delete payment"
                          >
                            <TrashIcon />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-[var(--color-text-muted)] text-center py-4">No payment history for this student.</p>
                )}
              </div>
            ))
          ) : (
            <div className="text-center py-10 border-2 border-dashed border-[var(--color-border)] rounded-lg">
              <p className="text-[var(--color-text-muted)]">No students have been added yet.</p>
              <p className="text-sm text-[var(--color-text-subtle)] mt-1">Add a student on the Schedule page to begin tracking payments.</p>
            </div>
          )}
        </div>
      </div>

      {isModalOpen && (
        <AddPaymentModal
          students={students}
          onClose={() => setIsModalOpen(false)}
          onAddPayment={handleAddPayment}
        />
      )}
    </>
  );
};

export default PaymentsPage;
