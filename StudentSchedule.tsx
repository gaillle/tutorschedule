import React, { useState, useMemo } from 'react';
import { Student, Session } from '../types.ts';
import { formatDate, formatTime, generateICSFile } from '../utils/dateUtils.ts';
import { formatCurrency } from '../utils/currencyUtils.ts';
import AddSessionModal from './AddSessionModal.tsx';
import ExportScheduleModal from './ExportScheduleModal.tsx';
import ProgressNotesModal from './ProgressNotesModal.tsx';
import EditStudentModal from './EditStudentModal.tsx';
import { BackIcon, AddIcon, TrashIcon, EditIcon, ShareIcon, CalendarDaysIcon, DocumentTextIcon, CalendarPlusIcon, PaperClipIcon, ListBulletIcon, AcademicCapIcon } from '../constants.tsx';

type Tab = 'schedule' | 'progress';
type ProgressView = 'date' | 'log';

interface StudentScheduleProps {
  student: Student;
  sessions: Session[];
  onBack: () => void;
  onAddSessions: (sessions: Omit<Session, 'id'>[]) => void;
  onUpdateSession: (session: Session) => void;
  onUpdateStudent: (student: Student) => void;
  onDeleteSession: (sessionId: string) => void;
  onDeleteStudent: (studentId: string) => void;
  defaultSubject: string;
}

const StudentSchedule: React.FC<StudentScheduleProps> = ({ student, sessions, onBack, onAddSessions, onUpdateSession, onUpdateStudent, onDeleteSession, onDeleteStudent, defaultSubject }) => {
  const [activeTab, setActiveTab] = useState<Tab>('schedule');
  const [progressView, setProgressView] = useState<ProgressView>('date');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isEditStudentModalOpen, setIsEditStudentModalOpen] = useState(false);
  const [editingSession, setEditingSession] = useState<Session | null>(null);
  const [sessionForProgress, setSessionForProgress] = useState<Session | null>(null);

  const sortedSessions = useMemo(() => 
    [...sessions].sort((a, b) => new Date(`${a.date}T${a.time}`).getTime() - new Date(`${b.date}T${b.time}`).getTime()),
    [sessions]
  );

  const sessionsWithProgress = useMemo(() => 
    sortedSessions.filter(s => s.progressNotes || s.attachedFile),
    [sortedSessions]
  );

  const handleAddSessions = (sessionsData: Omit<Session, 'id' | 'studentId'>[]) => {
    const sessionsWithStudentId = sessionsData.map(s => ({ ...s, studentId: student.id }));
    onAddSessions(sessionsWithStudentId);
    setIsAddModalOpen(false);
  };

  const handleUpdateSession = (session: Session) => {
    onUpdateSession(session);
    setEditingSession(null);
    setSessionForProgress(null);
  };

  const handleUpdateStudent = (updatedStudent: Student) => {
    onUpdateStudent(updatedStudent);
    setIsEditStudentModalOpen(false);
  };

  const handleAddToCalendar = (session: Session) => {
    const icsContent = generateICSFile(session, student.name);
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${session.subject}_${session.date}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const TabButton: React.FC<{tab: Tab, label: string, icon: React.ReactNode}> = ({ tab, label, icon }) => (
    <button
      onClick={() => setActiveTab(tab)}
      className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-t-lg border-b-2 transition-colors ${
        activeTab === tab
          ? 'border-[var(--color-primary-hover)] text-[var(--color-primary-hover)]'
          : 'border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text-base)]'
      }`}
    >
      {icon}
      {label}
    </button>
  );

  return (
    <>
      <div className="bg-[var(--color-surface)] rounded-xl shadow-sm border border-[var(--color-border)] p-6 animate-fade-in-up">
        <div className="flex flex-wrap justify-between items-center gap-4 mb-4">
          <div className="flex items-center gap-4">
            <button onClick={onBack} className="bg-[var(--color-input-bg)] text-[var(--color-text-base)] p-2 rounded-full hover:bg-[var(--color-border)] transition-colors" aria-label="Back to master schedule">
              <BackIcon />
            </button>
            <h2 className="text-3xl font-bold text-[var(--color-text-base)]">{student.name}</h2>
            <button onClick={() => setIsEditStudentModalOpen(true)} className="text-[var(--color-text-subtle)] hover:text-[var(--color-primary-hover)] transition-colors"><EditIcon /></button>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setIsExportModalOpen(true)} className="bg-[var(--color-input-bg)] text-[var(--color-text-base)] px-4 py-2 rounded-lg hover:bg-[var(--color-border)] transition-colors flex items-center gap-2">
              <ShareIcon />
              <span className="hidden sm:inline">Share</span>
            </button>
            <button onClick={() => setIsAddModalOpen(true)} className="bg-[var(--color-primary)] text-[var(--color-primary-text)] px-4 py-2 rounded-lg hover:bg-[var(--color-primary-hover)] transition-colors flex items-center gap-2">
              <AddIcon />
              <span>New Session</span>
            </button>
          </div>
        </div>

        <div className="bg-[var(--color-surface-alt)] border border-[var(--color-border)] rounded-lg p-4 mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <h4 className="text-sm font-semibold text-[var(--color-text-muted)] mb-1">Goals</h4>
            <p className="text-[var(--color-text-base)] whitespace-pre-wrap">{student.goals || 'No goals set.'}</p>
          </div>
          <div className="space-y-2">
            <div>
              <h4 className="text-sm font-semibold text-[var(--color-text-muted)]">Tuition Rate</h4>
              <p className="text-[var(--color-text-base)] font-semibold">{student.tuitionRate ? `${formatCurrency(student.tuitionRate, student.tuitionCurrency || 'HKD')} / hr` : 'Not set'}</p>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-[var(--color-text-muted)]">School</h4>
              <p className="text-[var(--color-text-base)]">{student.school || 'Not set'}</p>
            </div>
          </div>
        </div>
        
        <div className="border-b border-[var(--color-border)] mb-6">
          <nav className="flex -mb-px">
            <TabButton tab="schedule" label="Schedule" icon={<CalendarDaysIcon />} />
            <TabButton tab="progress" label="Progress History" icon={<DocumentTextIcon />} />
          </nav>
        </div>

        {activeTab === 'schedule' && (
          sortedSessions.length > 0 ? (
            <ul className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
              {sortedSessions.map(session => (
                <li key={session.id} className="bg-[var(--color-surface-alt)] p-4 rounded-lg flex justify-between items-start transition-transform hover:scale-[1.02] hover:bg-[var(--color-surface-hover)]">
                  <div className="flex-grow">
                    <p className="font-semibold text-[var(--color-primary-hover)]">{session.subject}</p>
                    <p className="text-sm text-[var(--color-text-base)]">{formatDate(session.date)} at {formatTime(session.time)}</p>
                    {session.notes && <p className="text-sm text-[var(--color-text-muted)] mt-1 italic">Notes: {session.notes}</p>}
                  </div>
                  <div className="flex items-center gap-1 ml-2">
                      <button onClick={() => setSessionForProgress(session)} title="Lesson Plan & Notes" className="text-[var(--color-text-subtle)] hover:text-[var(--color-primary-hover)] transition-colors p-1 rounded-full" aria-label="Add/Edit Notes"><DocumentTextIcon /></button>
                      <button onClick={() => handleAddToCalendar(session)} title="Add to Calendar" className="text-[var(--color-text-subtle)] hover:text-[var(--color-primary-hover)] transition-colors p-1 rounded-full" aria-label="Add to Calendar"><CalendarPlusIcon /></button>
                      <button onClick={() => setEditingSession(session)} title="Edit Session" className="text-[var(--color-text-subtle)] hover:text-[var(--color-primary-hover)] transition-colors p-1 rounded-full" aria-label="Edit session"><EditIcon /></button>
                      <button onClick={() => onDeleteSession(session.id)} title="Delete Session" className="text-[var(--color-text-subtle)] hover:text-[var(--color-danger-text-strong)] transition-colors p-1 rounded-full" aria-label="Delete session"><TrashIcon /></button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="text-center py-10 border-2 border-dashed border-[var(--color-border)] rounded-lg">
              <p className="text-[var(--color-text-muted)]">No sessions scheduled for {student.name}.</p>
              <button onClick={() => setIsAddModalOpen(true)} className="mt-2 text-[var(--color-primary-hover)] hover:underline font-semibold">Schedule the first one!</button>
            </div>
          )
        )}

        {activeTab === 'progress' && (
          <div>
            <div className="flex justify-end mb-4">
              <div className="inline-flex rounded-md shadow-sm bg-[var(--color-input-bg)] p-1">
                <button onClick={() => setProgressView('date')} className={`px-3 py-1 text-sm font-semibold rounded ${progressView === 'date' ? 'bg-[var(--color-surface)] text-[var(--color-primary-hover)] shadow' : 'text-[var(--color-text-muted)]'}`}><CalendarDaysIcon className="inline h-4 w-4 mr-1"/> By Date</button>
                <button onClick={() => setProgressView('log')} className={`px-3 py-1 text-sm font-semibold rounded ${progressView === 'log' ? 'bg-[var(--color-surface)] text-[var(--color-primary-hover)] shadow' : 'text-[var(--color-text-muted)]'}`}><ListBulletIcon className="inline h-4 w-4 mr-1"/> Content Log</button>
              </div>
            </div>
            {sessionsWithProgress.length > 0 ? (
              <ul className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
                {progressView === 'date' && sessionsWithProgress.map(session => (
                  <li key={session.id} className="bg-[var(--color-surface-alt)] p-4 rounded-lg border border-[var(--color-border)]">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <p className="font-semibold text-[var(--color-primary-hover)]">{session.subject}</p>
                        <p className="text-sm text-[var(--color-text-base)]">{formatDate(session.date)}</p>
                      </div>
                      <button onClick={() => setSessionForProgress(session)} className="text-sm bg-[var(--color-border)] text-[var(--color-text-base)] px-3 py-1 rounded-lg hover:bg-opacity-80 transition-colors">Edit Notes</button>
                    </div>
                    {session.progressNotes && <p className="text-sm text-[var(--color-text-base)] whitespace-pre-wrap bg-[var(--color-surface)] p-3 rounded-md border border-[var(--color-border)]">{session.progressNotes}</p>}
                    {session.attachedFile && <div className="mt-2"><a href={session.attachedFile.data} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-primary-hover)] hover:underline"><PaperClipIcon />{session.attachedFile.name}</a></div>}
                  </li>
                ))}
                {progressView === 'log' && sessionsWithProgress.map(session => (
                  <li key={session.id} className="bg-[var(--color-surface-alt)] p-4 rounded-lg border border-[var(--color-border)]">
                    <p className="text-sm text-[var(--color-text-muted)] mb-1">{formatDate(session.date)} - <span className="font-semibold text-[var(--color-primary-hover)]">{session.subject}</span></p>
                    {session.progressNotes ? <p className="text-sm text-[var(--color-text-base)] whitespace-pre-wrap bg-[var(--color-surface)] p-3 rounded-md border border-[var(--color-border)]">{session.progressNotes}</p> : <p className="text-sm text-[var(--color-text-subtle)] italic">No written notes for this session.</p>}
                    {session.attachedFile && <div className="mt-2"><a href={session.attachedFile.data} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-primary-hover)] hover:underline"><PaperClipIcon />{session.attachedFile.name}</a></div>}
                  </li>
                ))}
              </ul>
            ) : (
              <div className="text-center py-10 border-2 border-dashed border-[var(--color-border)] rounded-lg">
                <p className="text-[var(--color-text-muted)]">No progress notes have been added for this student.</p>
                <p className="text-sm text-[var(--color-text-subtle)] mt-1">Add notes to any session from the "Schedule" tab.</p>
              </div>
            )}
          </div>
        )}
      </div>

      {isAddModalOpen && <AddSessionModal onClose={() => setIsAddModalOpen(false)} onAddSessions={handleAddSessions} defaultSubject={defaultSubject} />}
      {editingSession && <AddSessionModal onClose={() => setEditingSession(null)} onUpdateSession={handleUpdateSession} sessionToEdit={editingSession} defaultSubject={defaultSubject} />}
      {isExportModalOpen && <ExportScheduleModal student={student} sessions={sessions} onClose={() => setIsExportModalOpen(false)} />}
      {sessionForProgress && <ProgressNotesModal session={sessionForProgress} onSave={handleUpdateSession} onClose={() => setSessionForProgress(null)} />}
      {isEditStudentModalOpen && <EditStudentModal student={student} onSave={handleUpdateStudent} onClose={() => setIsEditStudentModalOpen(false)} />}
    </>
  );
};

export default StudentSchedule;
