import React, { useMemo } from 'react';
import { Session, Payment, TutorTask, Student, ViewState, ScheduleItem } from '../types.ts';
import { formatDashboardDate, formatTime, getTodayDateString } from '../utils/dateUtils.ts';
import { BriefcaseIcon } from '../constants.tsx';

interface DashboardProps {
  sessions: Session[];
  payments: Payment[];
  tasks: TutorTask[];
  students: Student[];
  onNavigate: (view: ViewState) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ sessions, payments, tasks, students, onNavigate }) => {
  const upcomingItems = useMemo(() => {
    const today = getTodayDateString();
    const allItems: ScheduleItem[] = [
      ...sessions.map(s => ({ ...s, itemType: 'session' as const })),
      ...tasks.map(t => ({ ...t, itemType: 'task' as const }))
    ];
    return allItems
      .filter(item => item.date >= today)
      .sort((a, b) => new Date(`${a.date}T${a.time}`).getTime() - new Date(`${b.date}T${b.time}`).getTime())
      .slice(0, 5);
  }, [sessions, tasks]);

  const totalRevenue = useMemo(() => {
    return payments.filter(p => p.status === 'Paid').reduce((sum, p) => sum + p.amount, 0);
  }, [payments]);

  const totalOutstanding = useMemo(() => {
    return payments.filter(p => p.status === 'Pending').reduce((sum, p) => sum + p.amount, 0);
  }, [payments]);

  const getStudentName = (studentId: string) => {
    return students.find(s => s.id === studentId)?.name || 'Unknown';
  };

  return (
    <div className="animate-fade-in-up">
      <h1 className="text-4xl font-bold text-[var(--color-text-base)] mb-2">Welcome Back!</h1>
      <p className="text-[var(--color-text-muted)] mb-8">Here's a snapshot of your tutoring business.</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Column: Upcoming */}
        <div className="md:col-span-2 bg-[var(--color-surface)] p-6 rounded-xl shadow-sm border border-[var(--color-border)]">
          <h2 className="text-xl font-bold text-[var(--color-text-base)] mb-4">What's Next</h2>
          {upcomingItems.length > 0 ? (
            <ul className="space-y-3">
              {upcomingItems.map(item => (
                <li key={item.id} className="bg-[var(--color-surface-alt)] p-3 rounded-lg flex items-center justify-between border border-[var(--color-border)]">
                  <div className="flex items-center gap-3 flex-grow">
                    {item.itemType === 'task' && <div className="text-[var(--color-secondary)]"><BriefcaseIcon /></div>}
                    <div className="flex-grow">
                      {item.itemType === 'session' ? (
                          <>
                              <p className="font-semibold text-[var(--color-primary-hover)]">
                                  {getStudentName(item.studentId)}
                              </p>
                              <p className="text-sm text-[var(--color-text-muted)]">
                                  {item.subject} &bull; {formatDashboardDate(item.date)}
                              </p>
                          </>
                      ) : (
                          <>
                              <p className="font-semibold text-[var(--color-secondary)]">
                                  {item.title}
                              </p>
                              <p className="text-sm text-[var(--color-text-muted)]">
                                  {formatDashboardDate(item.date)}
                              </p>
                          </>
                      )}
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0 ml-4">
                      <p className="text-sm font-medium text-[var(--color-text-base)]">{formatTime(item.time)}</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="text-center py-10 border-2 border-dashed border-[var(--color-border)] rounded-lg">
              <p className="text-[var(--color-text-muted)]">Your schedule is clear for now!</p>
            </div>
          )}
          <button 
            onClick={() => onNavigate({ page: 'schedule' })}
            className="mt-6 w-full text-center px-4 py-2 bg-[var(--color-primary)] text-[var(--color-primary-text)] rounded-lg hover:bg-[var(--color-primary-hover)] transition-colors font-semibold"
          >
            View Full Schedule
          </button>
        </div>

        {/* Right Column: Financials */}
        <div className="md:col-span-1 bg-[var(--color-surface)] p-6 rounded-xl shadow-sm border border-[var(--color-border)]">
          <h2 className="text-xl font-bold text-[var(--color-text-base)] mb-4">Financials</h2>
          <div className="space-y-4">
            <div className="bg-[var(--color-success-bg)] p-4 rounded-lg border border-[var(--color-success-border)]">
              <p className="text-sm text-[var(--color-success-text)]">Total Revenue</p>
              <p className="text-3xl font-bold text-[var(--color-success-text-strong)]">${totalRevenue.toFixed(2)}</p>
            </div>
            <div className="bg-[var(--color-warning-bg)] p-4 rounded-lg border border-[var(--color-warning-border)]">
              <p className="text-sm text-[var(--color-warning-text)]">Outstanding Payments</p>
              <p className="text-3xl font-bold text-[var(--color-warning-text-strong)]">${totalOutstanding.toFixed(2)}</p>
            </div>
          </div>
          <button 
            onClick={() => onNavigate({ page: 'payments' })}
            className="mt-6 w-full text-center px-4 py-2 bg-[var(--color-primary)] text-[var(--color-primary-text)] rounded-lg hover:bg-[var(--color-primary-hover)] transition-colors font-semibold"
          >
            Manage Payments
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
