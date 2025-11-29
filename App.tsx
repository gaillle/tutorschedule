import React, { useState, useMemo } from 'react';
import { Student, Session, ViewState, TutorTask, Payment, PaymentStatus, GeminiBulkSession } from './types.ts';
import useLocalStorage from './hooks/useLocalStorage.ts';
import Header from './components/Header.tsx';
import Dashboard from './components/Dashboard.tsx';
import MasterSchedule from './components/MasterSchedule.tsx';
import StudentSchedule from './components/StudentSchedule.tsx';
import PaymentsPage from './components/PaymentsPage.tsx';
import WeeklyOverview from './components/WeeklyOverview.tsx';
import AiBulkScheduleModal from './components/AiBulkScheduleModal.tsx';
import SettingsPage from './components/SettingsPage.tsx';
import { ThemeProvider } from './contexts/ThemeContext.tsx';

const App: React.FC = () => {
  const [students, setStudents] = useLocalStorage<Student[]>('students', []);
  const [sessions, setSessions] = useLocalStorage<Session[]>('sessions', []);
  const [tasks, setTasks] = useLocalStorage<TutorTask[]>('tasks', []);
  const [payments, setPayments] = useLocalStorage<Payment[]>('payments', []);
  const [defaultSubject, setDefaultSubject] = useLocalStorage<string>('defaultSubject', 'English');
  const [currentView, setCurrentView] = useState<ViewState>({ page: 'dashboard' });
  const [studentForBulkSchedule, setStudentForBulkSchedule] = useState<Student | null>(null);

  const handleAddStudent = (name: string) => {
    const newStudent: Student = { id: `student-${Date.now()}`, name };
    setStudents(prev => [...prev, newStudent]);
    setStudentForBulkSchedule(newStudent); // Trigger the AI bulk schedule modal
  };

  const handleUpdateStudent = (updatedStudent: Student) => {
    setStudents(prev => prev.map(s => s.id === updatedStudent.id ? updatedStudent : s));
  };

  const handleDeleteStudent = (studentId: string) => {
    if (window.confirm('Are you sure you want to delete this student and all their associated data (sessions, payments)? This action cannot be undone.')) {
      setStudents(prev => prev.filter(s => s.id !== studentId));
      setSessions(prev => prev.filter(s => s.studentId !== studentId));
      setPayments(prev => prev.filter(p => p.studentId !== studentId));
      if (currentView.page === 'student' && currentView.studentId === studentId) {
        setCurrentView({ page: 'dashboard' });
      }
    }
  };

  const handleAddSessions = (sessionsToAdd: Omit<Session, 'id'>[]) => {
    const newSessions: Session[] = sessionsToAdd.map((s, i) => ({
      ...s,
      id: `session-${Date.now()}-${i}`,
    }));
    setSessions(prev => [...prev, ...newSessions]);
  };

  const handleUpdateSession = (updatedSession: Session) => {
    setSessions(prev => prev.map(s => s.id === updatedSession.id ? updatedSession : s));
  };

  const handleDeleteSession = (sessionId: string) => {
    setSessions(prev => prev.filter(s => s.id !== sessionId));
  };

  const handleAddTask = (task: Omit<TutorTask, 'id'>) => {
    const newTask: TutorTask = { ...task, id: `task-${Date.now()}` };
    setTasks(prev => [...prev, newTask]);
  };

  const handleUpdateTask = (updatedTask: TutorTask) => {
    setTasks(prev => prev.map(t => t.id === updatedTask.id ? updatedTask : t));
  };

  const handleDeleteTask = (taskId: string) => {
    setTasks(prev => prev.filter(t => t.id !== taskId));
  };

  const handleAddPayment = (payment: Omit<Payment, 'id'>) => {
    const newPayment: Payment = { ...payment, id: `payment-${Date.now()}` };
    setPayments(prev => [...prev, newPayment]);
  };

  const handleUpdatePaymentStatus = (paymentId: string, status: PaymentStatus) => {
    setPayments(prev => prev.map(p => p.id === paymentId ? { ...p, status } : p));
  };

  const handleDeletePayment = (paymentId: string) => {
    setPayments(prev => prev.filter(p => p.id !== paymentId));
  };

  const handleBulkScheduleComplete = (generatedSessions: GeminiBulkSession[], student: Student) => {
    const sessionsWithStudentId = generatedSessions.map(s => ({ ...s, studentId: student.id }));
    handleAddSessions(sessionsWithStudentId);
    setCurrentView({ page: 'student', studentId: student.id });
    setStudentForBulkSchedule(null);
  };

  const handleBulkScheduleClose = (student: Student) => {
    setCurrentView({ page: 'student', studentId: student.id });
    setStudentForBulkSchedule(null);
  };

  const handleExportData = () => {
    const data = { students, sessions, tasks, payments, defaultSubject };
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(data, null, 2))}`;
    const link = document.createElement("a");
    link.href = jsonString;
    link.download = "tutor_schedule_data.json";
    link.click();
  };

  const handleImportData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    if (event.target.files && event.target.files[0]) {
      fileReader.readAsText(event.target.files[0], "UTF-8");
      fileReader.onload = e => {
        try {
          const data = JSON.parse(e.target?.result as string);
          if (data.students && data.sessions && data.tasks && data.payments) {
            setStudents(data.students);
            setSessions(data.sessions);
            setTasks(data.tasks);
            setPayments(data.payments);
            if (data.defaultSubject) {
              setDefaultSubject(data.defaultSubject);
            }
            alert("Data imported successfully!");
            setCurrentView({ page: 'dashboard' });
          } else {
            alert("Invalid data file. Please make sure you are importing a valid file exported from this application.");
          }
        } catch (error) {
          alert("Error parsing data file. The file may be corrupted.");
          console.error("Import error:", error);
        }
      };
    }
  };

  const handleClearAllData = () => {
    const confirmation = prompt('This action will permanently delete all students, sessions, tasks, and payments. This cannot be undone. To confirm, please type "DELETE" in all caps.');
    if (confirmation === "DELETE") {
      setStudents([]);
      setSessions([]);
      setTasks([]);
      setPayments([]);
      setDefaultSubject('English');
      alert("All application data has been cleared.");
      setCurrentView({ page: 'dashboard' });
    } else {
      alert("Deletion cancelled.");
    }
  };

  const renderContent = () => {
    switch (currentView.page) {
      case 'dashboard':
        return <Dashboard sessions={sessions} payments={payments} tasks={tasks} students={students} onNavigate={setCurrentView} />;
      case 'schedule':
        return <MasterSchedule students={students} sessions={sessions} tasks={tasks} onAddStudent={handleAddStudent} onSelectStudent={(studentId) => setCurrentView({ page: 'student', studentId })} onUpdateSession={handleUpdateSession} onDeleteSession={handleDeleteSession} onAddTask={handleAddTask} onUpdateTask={handleUpdateTask} onDeleteTask={handleDeleteTask} defaultSubject={defaultSubject} />;
      case 'student': {
        const student = students.find(s => s.id === currentView.studentId);
        if (!student) {
          return <div className="text-center py-10"><p className="text-[var(--color-danger-text-strong)] text-lg">Error: Student not found.</p><button onClick={() => setCurrentView({ page: 'dashboard' })} className="mt-4 px-4 py-2 bg-[var(--color-primary)] text-[var(--color-primary-text)] rounded-lg hover:bg-[var(--color-primary-hover)] transition-colors">Back to Dashboard</button></div>;
        }
        return <StudentSchedule student={student} sessions={sessions.filter(s => s.studentId === student.id)} onBack={() => setCurrentView({ page: 'schedule' })} onAddSessions={handleAddSessions} onUpdateSession={handleUpdateSession} onUpdateStudent={handleUpdateStudent} onDeleteSession={handleDeleteSession} onDeleteStudent={handleDeleteStudent} defaultSubject={defaultSubject} />;
      }
      case 'payments':
        return <PaymentsPage students={students} payments={payments} onAddPayment={handleAddPayment} onUpdatePaymentStatus={handleUpdatePaymentStatus} onDeletePayment={handleDeletePayment} />;
      case 'weekly':
        return <WeeklyOverview students={students} sessions={sessions} tasks={tasks} />;
      case 'settings':
        return <SettingsPage onExport={handleExportData} onImport={handleImportData} onClearAllData={handleClearAllData} defaultSubject={defaultSubject} setDefaultSubject={setDefaultSubject} />;
      default:
        return null;
    }
  };

  return (
    <ThemeProvider>
      <div className="min-h-screen bg-[var(--color-bg)] font-sans">
        <Header currentView={currentView} setCurrentView={setCurrentView} />
        <main className="container mx-auto p-4 sm:p-6 lg:p-8 max-w-7xl">
          {renderContent()}
        </main>
        {studentForBulkSchedule && (
          <AiBulkScheduleModal
            student={studentForBulkSchedule}
            onComplete={(sessions) => handleBulkScheduleComplete(sessions, studentForBulkSchedule)}
            onClose={() => handleBulkScheduleClose(studentForBulkSchedule)}
          />
        )}
      </div>
    </ThemeProvider>
  );
};

export default App;
