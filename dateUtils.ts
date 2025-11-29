import { Session } from '../types.ts';

export const formatDate = (dateString: string): string => {
  const date = new Date(dateString + 'T00:00:00'); // Treat as local timezone
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date);
};

export const formatDashboardDate = (dateString: string): string => {
  const date = new Date(dateString + 'T00:00:00'); // Treat as local timezone
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  }).format(date);
};

export const formatTime = (timeString: string): string => {
  const [hours, minutes] = timeString.split(':');
  const date = new Date();
  date.setHours(parseInt(hours, 10));
  date.setMinutes(parseInt(minutes, 10));
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: 'numeric',
    hour12: true,
  }).format(date);
};

export const getTodayDateString = (): string => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

export const addWeeks = (dateString: string, weeks: number): string => {
    const date = new Date(dateString + 'T00:00:00');
    date.setDate(date.getDate() + weeks * 7);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

export const getWeekDays = (currentDate: Date): Date[] => {
    const week = [];
    const date = new Date(currentDate);
    // Find the first day of the week (Sunday)
    date.setDate(date.getDate() - date.getDay());
    for (let i = 0; i < 7; i++) {
        week.push(new Date(date));
        date.setDate(date.getDate() + 1);
    }
    return week;
};

export const isSameDate = (date1: Date, date2String: string): boolean => {
    const date2 = new Date(date2String + 'T00:00:00');
    return date1.getFullYear() === date2.getFullYear() &&
           date1.getMonth() === date2.getMonth() &&
           date1.getDate() === date2.getDate();
};

// Function to generate .ics file content
export const generateICSFile = (session: Session, studentName: string): string => {
    const toICSDate = (date: Date) => {
        return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    };

    const startDate = new Date(`${session.date}T${session.time}:00`);
    const endDate = new Date(startDate.getTime() + 60 * 60 * 1000); // Assume 1 hour duration

    const icsContent = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//TutorSchedulePro//EN',
        'BEGIN:VEVENT',
        `UID:${session.id}@tutorschedule.pro`,
        `DTSTAMP:${toICSDate(new Date())}`,
        `DTSTART:${toICSDate(startDate)}`,
        `DTEND:${toICSDate(endDate)}`,
        `SUMMARY:${session.subject} - ${studentName}`,
        `DESCRIPTION:${session.notes || `Tutoring session for ${studentName}.`}`,
        'END:VEVENT',
        'END:VCALENDAR'
    ].join('\r\n');

    return icsContent;
};
