import React, { useState, useMemo } from 'react';
import { Student, Session, TutorTask, ScheduleItem } from '../types.ts';
import { getWeekDays, isSameDate, formatTime } from '../utils/dateUtils.ts';
import { BriefcaseIcon } from '../constants.tsx';
import { useScreenOrientation } from '../hooks/useScreenOrientation.ts';

interface WeeklyOverviewProps {
  students: Student[];
  sessions: Session[];
  tasks: TutorTask[];
}

const WeeklyOverview: React.FC<WeeklyOverviewProps> = ({ students, sessions, tasks }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const isPortrait = useScreenOrientation();

  const weekDays = useMemo(() => getWeekDays(currentDate), [currentDate]);
  
  const scheduleItems = useMemo(() => {
    const allItems: ScheduleItem[] = [
      ...sessions.map(s => ({ ...s, itemType: 'session' as const })),
      ...tasks.map(t => ({ ...t, itemType: 'task' as const }))
    ];
    return allItems.sort((a, b) => new Date(`1970-01-01T${a.time}`).getTime() - new Date(`1970-01-01T${b.time}`).getTime());
  }, [sessions, tasks]);

  const getStudentName = (studentId: string) => {
    return students.find(s => s.id === studentId)?.name || 'Unknown';
  };

  const changeWeek = (amount: number) => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setDate(newDate.getDate() + amount * 7);
      return newDate;
    });
  };

  const weekFormatter = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' });

  const LandscapeView = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-1">
      {weekDays.map(day => {
        const dayItems = scheduleItems.filter(item => isSameDate(day, item.date));
        const isToday = isSameDate(new Date(), day.toISOString().split('T')[0]);
        return (
          <div key={day.toISOString()} className={`bg-[var(--color-surface-alt)] rounded-lg p-2 min-h-[200px] ${isToday ? 'border-2 border-[var(--color-primary)]' : 'border border-[var(--color-border)]'}`}>
            <div className="text-center mb-2 pb-2 border-b border-[var(--color-border)]">
              <p className={`font-bold ${isToday ? 'text-[var(--color-primary-hover)]' : 'text-[var(--color-text-base)]'}`}>{day.toLocaleDateString('en-US', { weekday: 'short' })}</p>
              <p className={`text-sm ${isToday ? 'text-[var(--color-primary)]' : 'text-[var(--color-text-muted)]'}`}>{day.getDate()}</p>
            </div>
            <div className="space-y-2 overflow-y-auto max-h-[60vh]">
              {dayItems.length > 0 ? dayItems.map(item => (
                <div key={item.id} className="bg-[var(--color-surface)]/80 p-2 rounded-md text-xs border border-[var(--color-border)]">
                  <p className="font-bold text-[var(--color-text-base)] truncate">{formatTime(item.time)}</p>
                  {item.itemType === 'session' ? (
                    <>
                      <p className="text-[var(--color-primary-hover)] font-semibold truncate">{item.subject}</p>
                      <p className="text-[var(--color-text-muted)] truncate">{getStudentName(item.studentId)}</p>
                    </>
                  ) : (
                    <div className="flex items-center gap-1">
                      <BriefcaseIcon />
                      <p className="text-[var(--color-secondary)] font-semibold truncate">{item.title}</p>
                    </div>
                  )}
                </div>
              )) : (
                <div className="h-full flex items-center justify-center">
                  <p className="text-[var(--color-border)] text-xs">Empty</p>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );

  const PortraitView = () => (
    <div className="space-y-4">
      {weekDays.map(day => {
        const dayItems = scheduleItems.filter(item => isSameDate(day, item.date));
        const isToday = isSameDate(new Date(), day.toISOString().split('T')[0]);
        return (
          <div key={day.toISOString()} className={`bg-[var(--color-surface-alt)] rounded-lg p-3 ${isToday ? 'border-2 border-[var(--color-primary)]' : 'border border-[var(--color-border)]'}`}>
            <div className={`mb-2 pb-2 border-b ${isToday ? 'border-[var(--color-border)]' : 'border-[var(--color-border)]'}`}>
              <p className={`font-bold ${isToday ? 'text-[var(--color-primary-hover)]' : 'text-[var(--color-text-base)]'}`}>{day.toLocaleDateString('en-US', { weekday: 'long' })}</p>
              <p className={`text-sm ${isToday ? 'text-[var(--color-primary)]' : 'text-[var(--color-text-muted)]'}`}>{day.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}</p>
            </div>
            {dayItems.length > 0 ? (
              <ul className="space-y-2">
                {dayItems.map(item => (
                  <li key={item.id} className="bg-[var(--color-surface)]/80 p-3 rounded-md border border-[var(--color-border)] flex gap-4 items-start">
                    <p className="font-bold text-[var(--color-text-base)] text-sm w-20">{formatTime(item.time)}</p>
                    <div className="flex-grow">
                      {item.itemType === 'session' ? (
                        <>
                          <p className="text-[var(--color-primary-hover)] font-semibold">{item.subject}</p>
                          <p className="text-[var(--color-text-muted)] text-sm">{getStudentName(item.studentId)}</p>
                        </>
                      ) : (
                        <div className="flex items-center gap-2">
                          <BriefcaseIcon className="text-[var(--color-secondary)]" />
                          <p className="text-[var(--color-secondary)] font-semibold">{item.title}</p>
                        </div>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-center text-sm text-[var(--color-text-subtle)] py-4">No sessions scheduled.</p>
            )}
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="bg-[var(--color-surface)] rounded-xl shadow-sm border border-[var(--color-border)] p-6 animate-fade-in-up">
      <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
        <div>
            <h2 className="text-3xl font-bold text-[var(--color-text-base)]">Weekly Overview</h2>
            <p className="text-[var(--color-text-muted)]">{weekFormatter.format(weekDays[0])}</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => changeWeek(-1)} className="px-4 py-2 bg-[var(--color-input-bg)] text-[var(--color-text-base)] rounded-lg hover:bg-[var(--color-border)] transition-colors">Prev</button>
          <button onClick={() => setCurrentDate(new Date())} className="px-4 py-2 bg-[var(--color-input-bg)] text-[var(--color-text-base)] rounded-lg hover:bg-[var(--color-border)] transition-colors">Today</button>
          <button onClick={() => changeWeek(1)} className="px-4 py-2 bg-[var(--color-input-bg)] text-[var(--color-text-base)] rounded-lg hover:bg-[var(--color-border)] transition-colors">Next</button>
        </div>
      </div>
      {isPortrait ? <PortraitView /> : <LandscapeView />}
    </div>
  );
};

export default WeeklyOverview;
