export interface Session {
  id: string;
  studentId: string;
  date: string; // "YYYY-MM-DD"
  time: string; // "HH:mm"
  subject: string;
  notes?: string;
  progressNotes?: string;
  attachedFile?: {
    name: string;
    type: string;
    data: string; // Base64 data URL
  };
}

export type Currency = 'HKD' | 'RMB';

export interface Student {
  id:string;
  name: string;
  tuitionRate?: number;
  tuitionCurrency?: Currency;
  school?: string;
  goals?: string;
}

export interface TutorTask {
  id: string;
  date: string; // "YYYY-MM-DD"
  time: string; // "HH:mm"
  title: string;
  notes?: string;
}

export type PaymentStatus = 'Paid' | 'Pending';

export interface Payment {
  id: string;
  studentId: string;
  amount: number;
  currency: Currency;
  date: string; // "YYYY-MM-DD"
  status: PaymentStatus;
  notes?: string;
}

export type ViewState = 
  | { page: 'dashboard' }
  | { page: 'schedule' } 
  | { page: 'student'; studentId: string } 
  | { page: 'payments' }
  | { page: 'weekly' }
  | { page: 'settings' };

export interface GeminiScheduleSuggestion {
    date: string;
    time: string;
    subject: string;
}

export interface GeminiBulkSession {
    subject: string;
    date: string; // YYYY-MM-DD
    time: string; // HH:mm
}

export type ScheduleItem = (Session & { itemType: 'session' }) | (TutorTask & { itemType: 'task' });

export type Theme = 'rosegold' | 'forest' | 'winter';
