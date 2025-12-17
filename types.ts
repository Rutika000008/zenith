export interface Student {
  id: string;
  name: string;
  email: string;
  grade: string;
  attendance: number; // percentage
  gpa: number;
  status: 'Active' | 'At Risk' | 'Inactive';
}

export interface Exam {
  id: string;
  subject: string;
  topic: string;
  date: string;
  questions?: Question[];
  status: 'Scheduled' | 'Completed' | 'Draft';
}

export interface Question {
  id: number;
  text: string;
  options: string[];
  correctAnswer: number; // Index of the correct option
}

export interface AIAnalysisResult {
  summary: string;
  recommendations: string[];
  riskLevel: 'Low' | 'Medium' | 'High';
}

export interface TimetableEntry {
  id: string;
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday';
  startTime: string;
  endTime: string;
  subject: string;
  room: string;
}

export interface SyllabusModule {
  week: number;
  title: string;
  description: string;
}

export interface Course {
  id: string;
  name: string;
  code: string;
  instructor: string;
  credits: number;
  description: string;
  topics?: string[];
  syllabus?: SyllabusModule[];
}

export enum View {
  DASHBOARD = 'DASHBOARD',
  COURSES = 'COURSES',
  STUDENTS = 'STUDENTS',
  EXAMS = 'EXAMS',
  TIMETABLE = 'TIMETABLE',
  ATTENDANCE = 'ATTENDANCE',
  PROGRESS = 'PROGRESS',
  LOGISTICS = 'LOGISTICS',
  AI_GENERATOR = 'AI_GENERATOR',
}

export interface ChartData {
  name: string;
  value: number;
}

export interface AcademicReport {
  overallAssessment: string;
  strengths: string[];
  areasForImprovement: string[];
  semesterOutlook: string;
}

export interface ExamHall {
  id: string;
  name: string;
  capacity: number;
}

export interface SeatAllocation {
  id: string;
  examId: string;
  studentId: string;
  hallId: string;
  seatNumber: string;
}