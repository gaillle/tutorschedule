import React, { useMemo, useState } from 'react';
import { Student, Session } from '../types.ts';
import { getWeekDays, isSameDate, formatDate, formatTime } from '../utils/dateUtils.ts';
import { PrintIcon, CopyIcon } from '../constants.tsx';

interface ExportScheduleModalProps {
  student: Student;
  sessions: Session[];
  onClose: () => void;
}

const ExportScheduleModal: React.FC<ExportScheduleModalProps> = ({ student, sessions, onClose }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [copySuccess, setCopySuccess] = useState('');
  
  const weekDays = useMemo(() => getWeekDays(currentDate), [currentDate]);

  const weeklySessions = useMemo(() => {
    return sessions
      .filter(session => weekDays.some(day => isSameDate(day, session.date)))
      .sort((a, b) => new Date(`${a.date}T${a.time}`).getTime() - new Date(`${b.date}T${b.time}`).getTime());
  }, [sessions, weekDays]);

  const changeWeek = (amount: number) => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setDate(newDate.getDate() + amount * 7);
      return newDate;
    });
  };

  const weekFormatter = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric' });
  const weekDisplay = `${weekFormatter.format(weekDays[0])} - ${weekFormatter.format(weekDays[6])}`;

  const scheduleAsText = useMemo(() => {
    let text = `Schedule for ${student.name} - Week of ${weekDays[0].toLocaleDateString()}:\n\n`;
    if (weeklySessions.length === 0) {
      text += "No sessions scheduled for this week.";
    } else {
      weeklySessions.forEach(session => {
        text += `- ${session.subject} on ${formatDate(session.date)} at ${formatTime(session.time)}\n`;
      });
    }
    return text;
  }, [student, weeklySessions, weekDays]);

  const handleCopy = () => {
    navigator.clipboard.writeText(scheduleAsText).then(() => {
      setCopySuccess('Copied!');
      setTimeout(() => setCopySuccess(''), 2000);
    }, () => {
      setCopySuccess('Failed to copy.');
      setTimeout(() => setCopySuccess(''), 2000);
    });
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 bg-stone-900 bg-opacity-30 z-40 flex justify-center items-center p-4 print:hidden" onClick={onClose}>
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-schedule, #printable-schedule * {
            visibility: visible;
          }
          #printable-schedule {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
        }
      `}</style>
      <div className="bg-[var(--color-surface)] rounded-xl shadow-2xl w-full max-w-lg relative animate-fade-in-up border border-[var(--color-border)]" onClick={(e) => e.stopPropagation()}>
        <div id="printable-schedule">
          <div className="p-6 border-b border-[var(--color-border)]">
            <h3 className="text-xl font-bold text-[var(--color-text-base)]">Weekly Schedule for {student.name}</h3>
            <div className="flex justify-between items-center mt-2">
              <p className="text-sm text-[var(--color-text-muted)] font-semibold">{weekDisplay}</p>
              <div className="flex items-center gap-1 print:hidden">
                <button onClick={() => changeWeek(-1)} className="px-2 py-1 text-xs bg-[var(--color-input-bg)] text-[var(--color-text-base)] rounded-md hover:bg-[var(--color-border)] transition-colors">Prev</button>
                <button onClick={() => setCurrentDate(new Date())} className="px-2 py-1 text-xs bg-[var(--color-input-bg)] text-[var(--color-text-base)] rounded-md hover:bg-[var(--color-border)] transition-colors">Today</button>
                <button onClick={() => changeWeek(1)} className="px-2 py-1 text-xs bg-[var(--color-input-bg)] text-[var(--color-text-base)] rounded-md hover:bg-[var(--color-border)] transition-colors">Next</button>
              </div>
            </div>
          </div>
          <div className="p-6">
            {weeklySessions.length > 0 ? (
              <ul className="space-y-3">
                {weeklySessions.map(session => (
                  <li key={session.id} className="p-3 rounded-lg bg-[var(--color-surface-alt)] border border-[var(--color-border)]">
                    <p className="font-semibold text-[var(--color-primary-hover)]">{session.subject}</p>
                    <p className="text-sm text-[var(--color-text-base)]">{formatDate(session.date)}</p>
                    <p className="text-sm text-[var(--color-text-muted)]">{formatTime(session.time)}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[var(--color-text-muted)] text-center py-8">No sessions scheduled for this week.</p>
            )}
          </div>
        </div>
        <div className="p-6 bg-[var(--color-input-bg)]/50 rounded-b-xl border-t border-[var(--color-border)] flex flex-col sm:flex-row justify-end gap-3">
          <button onClick={handleCopy} className="px-4 py-2 bg-[var(--color-input-bg)] text-[var(--color-text-base)] rounded-lg hover:bg-[var(--color-border)] transition-colors flex items-center justify-center gap-2">
            <CopyIcon />
            {copySuccess || 'Copy as Text'}
          </button>
          <button onClick={handlePrint} className="px-4 py-2 bg-[var(--color-primary)] text-[var(--color-primary-text)] rounded-lg hover:bg-[var(--color-primary-hover)] transition-colors flex items-center justify-center gap-2">
            <PrintIcon />
            Print / Save PDF
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExportScheduleModal;
