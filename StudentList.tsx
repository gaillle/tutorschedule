import React, { useState } from 'react';
import { Student } from '../types.ts';
import { AddIcon } from '../constants.tsx';

interface StudentListProps {
  students: Student[];
  onAddStudent: (name: string) => void;
  onSelectStudent: (studentId: string) => void;
}

const StudentList: React.FC<StudentListProps> = ({ students, onAddStudent, onSelectStudent }) => {
  const [newStudentName, setNewStudentName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newStudentName.trim()) {
      onAddStudent(newStudentName.trim());
      setNewStudentName('');
    }
  };

  return (
    <div className="bg-[var(--color-surface)] rounded-xl shadow-sm border border-[var(--color-border)] p-6">
      <h2 className="text-2xl font-bold text-[var(--color-text-base)] mb-4">Students</h2>
      <form onSubmit={handleSubmit} className="flex gap-2 mb-4">
        <input
          type="text"
          value={newStudentName}
          onChange={(e) => setNewStudentName(e.target.value)}
          placeholder="New student name..."
          className="flex-grow bg-[var(--color-input-bg)] border border-[var(--color-border)] rounded-md px-3 py-2 text-[var(--color-text-base)] placeholder-[var(--color-text-subtle)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
          aria-label="New student name"
        />
        <button
          type="submit"
          className="bg-[var(--color-primary)] text-[var(--color-primary-text)] px-4 py-2 rounded-md hover:bg-[var(--color-primary-hover)] transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={!newStudentName.trim()}
          aria-label="Add new student"
        >
          <AddIcon />
          <span className="hidden sm:inline">Add</span>
        </button>
      </form>
      {students.length > 0 ? (
        <ul className="space-y-2 max-h-[60vh] overflow-y-auto pr-2">
          {students.map(student => (
            <li key={student.id}>
              <button
                onClick={() => onSelectStudent(student.id)}
                className="w-full text-left bg-[var(--color-surface-alt)] p-3 rounded-lg hover:bg-[var(--color-surface-hover)] transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] text-[var(--color-text-base)]"
              >
                {student.name}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="text-center py-6 border-2 border-dashed border-[var(--color-border)] rounded-lg">
          <p className="text-[var(--color-text-muted)]">No students yet.</p>
          <p className="text-sm text-[var(--color-text-subtle)]">Add one above to get started!</p>
        </div>
      )}
    </div>
  );
};

export default StudentList;
