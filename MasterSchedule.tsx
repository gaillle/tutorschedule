import React, { useState, useMemo } from 'react';
import { Student, Session, TutorTask, ScheduleItem } from '../types.ts';
import { formatDate, formatTime, getTodayDateString, generateICSFile } from '../utils/dateUtils.ts';
import StudentList from './StudentList.tsx';
import AddTaskModal from './AddTaskModal.tsx';
import AddSessionModal from './AddSessionModal.tsx';
import ProgressNotesModal from './ProgressNotesModal.tsx';
import { TrashIcon, BriefcaseIcon, AddIcon, EditIcon, CalendarPlusIcon, DocumentTextIcon } from '../constants.tsx';

interface MasterScheduleProps {
  students: Student[];
  sessions: Session[];
  tasks: TutorTask[];
  onAddStudent: (name: string) => void;
  onSelectStudent: (studentId: string) => void;
  onUpdateSession: (session: Session) => void;
  onDeleteSession: (sessionId: string) => void;
  onAddTask: (task: Omit<TutorTask, 'id'>) => void;
  onUpdateTask: (task: TutorTask) => void;
  onDeleteTask: (taskId: string) => void;
  defaultSubject: string;
}

const MasterSchedule: React.FC<MasterScheduleProps> = ({ students, sessions, tasks, onAddStudent, onSelectStudent, onUpdateSession, onDeleteSession, onAddTask, onUpdateTask, onDeleteTask, defaultSubject }) => {
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TutorTask | null>(null);
  const [editingSession, setEditingSession] = useState<Session | null>(null);
  const [sessionForProgress, setSessionForProgress] = useState<Session | null>(null);

  const getStudentName = (studentId: string) => {
    return students.find(s => s.id === studentId)?.name || 'Unknown Student';
  };

  const handleAddToCalendar = (session: Session) => {
    const studentName = getStudentName(session.studentId);
    const icsContent = generateICSFile(session, studentName);
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${session.subject}_${session.date}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleUpdateSession = (session: Session) => {
    onUpdateSession(session);
    setEditingSession(null);
    setSessionForProgress(null);
  };

  const scheduleItems = useMemo(() => {
    const today = getTodayDateString();
    const upcomingSess: ScheduleItem[] = sessions
      .filter(session => session.date >= today)
      .map(session => ({ ...session, itemType: 'session' }));

    const upcomingTasks: ScheduleItem[] = tasks
      .filter(task => task.date >= today)
      .map(task => ({ ...task, itemType: 'task' }));

    return [...upcomingSess, ...upcomingTasks]
      .sort((a, b) => new Date(`${a.date}T${a.time}`).getTime() - new Date(`${b.date}T${b.time}`).getTime());
  }, [sessions, tasks]);

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 animate-fade-in-up">
        <div className="md:col-span-1">
          <StudentList students={students} onAddStudent={onAddStudent} onSelectStudent={onSelectStudent} />
        </div>
        <div className="md:col-span-2">
          <div className="bg-[var(--color-surface)] rounded-xl shadow-sm border border-[var(--color-border)] p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-[var(--color-text-base)]">Upcoming Schedule</h2>
              <button
                onClick={() => setIsTaskModalOpen(true)}
                className="bg-[var(--color-secondary)] text-[var(--color-secondary-text)] px-4 py-2 rounded-lg hover:bg-[var(--color-secondary-hover)] transition-colors flex items-center gap-2"
              >
                <AddIcon />
                <span className="hidden sm:inline">Add Task</span>
              </button>
            </div>
            {scheduleItems.length > 0 ? (
              <ul className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
                {scheduleItems.map(item => (
                  <li key={item.id} className="bg-[var(--color-surface-alt)] p-4 rounded-lg flex justify-between items-start transition-transform hover:scale-[1.02] hover:bg-[var(--color-surface-hover)]">
                    <div className="flex items-start gap-4 flex-grow">
                      {item.itemType === 'task' && (
                        <div className="mt-1 text-[var(--color-secondary)]">
                          <BriefcaseIcon />
                        </div>
                      )}
                      <div>
                        <p className={`font-semibold ${item.itemType === 'session' ? 'text-[var(--color-primary-hover)]' : 'text-[var(--color-secondary)]'}`}>
                          {item.itemType === 'session' ? item.subject : item.title}
                        </p>
                        {item.itemType === 'session' && (
                          <p className="text-sm text-[var(--color-text-base)]">
                            <span className="font-medium">{getStudentName(item.studentId)}</span>
                          </p>
                        )}
                        <p className="text-sm text-[var(--color-text-muted)]">{formatDate(item.date)} at {formatTime(item.time)}</p>
                        {item.notes && <p className="text-sm text-[var(--color-text-muted)] mt-1 italic">Notes: {item.notes}</p>}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 ml-2">
                        {item.itemType === 'session' && (
                            <>
                                <button onClick={() => setSessionForProgress(item)} title="Lesson Plan & Notes" className="text-[var(--color-text-subtle)] hover:text-[var(--color-primary-hover)] transition-colors p-1 rounded-full" aria-label="Add/Edit Notes"><DocumentTextIcon /></button>
                                <button onClick={() => handleAddToCalendar(item)} title="Add to Calendar" className="text-[var(--color-text-subtle)] hover:text-[var(--color-primary-hover)] transition-colors p-1 rounded-full" aria-label="Add to Calendar"><CalendarPlusIcon /></button>
                            </>
                        )}
                        <button onClick={() => item.itemType === 'session' ? setEditingSession(item) : setEditingTask(item)} title={item.itemType === 'session' ? 'Edit Session' : 'Edit Task'} className="text-[var(--color-text-subtle)] hover:text-[var(--color-primary-hover)] transition-colors p-1 rounded-full" aria-label={`Edit ${item.itemType}`}>
                            <EditIcon />
                        </button>
                        <button onClick={() => item.itemType === 'session' ? onDeleteSession(item.id) : onDeleteTask(item.id)} title={item.itemType === 'session' ? 'Delete Session' : 'Delete Task'} className="text-[var(--color-text-subtle)] hover:text-[var(--color-danger-text-strong)] transition-colors p-1 rounded-full" aria-label={`Delete ${item.itemType}`}>
                            <TrashIcon />
                        </button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="text-center py-10 border-2 border-dashed border-[var(--color-border)] rounded-lg">
                <p className="text-[var(--color-text-muted)]">Your schedule is clear!</p>
                <p className="text-sm text-[var(--color-text-subtle)]">Add a session or a personal task.</p>
              </div>
            )}
          </div>
        </div>
      </div>
      {(isTaskModalOpen || editingTask) && (
        <AddTaskModal
          onClose={() => { setIsTaskModalOpen(false); setEditingTask(null); }}
          onAddTask={onAddTask}
          onUpdateTask={onUpdateTask}
          taskToEdit={editingTask}
        />
      )}
      {editingSession && (
        <AddSessionModal
            onClose={() => setEditingSession(null)}
            onUpdateSession={handleUpdateSession}
            sessionToEdit={editingSession}
            defaultSubject={defaultSubject}
        />
      )}
      {sessionForProgress && <ProgressNotesModal session={sessionForProgress} onSave={handleUpdateSession} onClose={() => setSessionForProgress(null)} />}
    </>
  );
};

export default MasterSchedule;
