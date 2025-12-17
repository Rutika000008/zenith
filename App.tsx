import React, { useState } from 'react';
import { View, Student, Exam, TimetableEntry, Course, ExamHall, SeatAllocation } from './types';
import Dashboard from './components/Dashboard';
import Students from './components/Students';
import ExamManager from './components/ExamManager';
import Timetable from './components/Timetable';
import Courses from './components/Courses';
import Attendance from './components/Attendance';
import ProgressMonitoring from './components/ProgressMonitoring';
import ExamLogistics from './components/ExamLogistics';
import { LayoutDashboard, Users, BookCheck, CalendarDays, BookOpen, Menu, Settings, ClipboardCheck, LineChart, Map } from 'lucide-react';

// Mock Data Initialization
const INITIAL_STUDENTS: Student[] = [
  { id: '1', name: 'Rutika Kharade', email: 'rutika.k@gmail.com', grade: 'A', attendance: 95, gpa: 3.8, status: 'Active' },
  { id: '2', name: 'Divya Guled', email: 'divya.g@gmail.com', grade: 'B', attendance: 82, gpa: 3.2, status: 'Active' },
  { id: '3', name: 'Atharv Patil', email: 'atharv.p@gmail.com', grade: 'C', attendance: 70, gpa: 2.4, status: 'At Risk' },
  { id: '4', name: 'Shubham Shinde', email: 'shubham.s@gmail.com', grade: 'A+', attendance: 98, gpa: 4.0, status: 'Active' },
  { id: '5', name: 'Riya Kumbhar', email: 'riya.k@gmail.com', grade: 'B-', attendance: 76, gpa: 2.8, status: 'Active' },
];

const INITIAL_EXAMS: Exam[] = [
  { id: '1', subject: 'Mathematics', topic: 'Calculus I', date: '2023-11-15', status: 'Completed' },
  { id: '2', subject: 'Physics', topic: 'Thermodynamics', date: '2023-11-20', status: 'Scheduled' },
];

const INITIAL_TIMETABLE: TimetableEntry[] = [
  { id: '1', day: 'Monday', startTime: '09:00', endTime: '10:00', subject: 'Mathematics', room: '101' },
  { id: '2', day: 'Monday', startTime: '10:00', endTime: '11:00', subject: 'Physics', room: 'Lab A' },
  { id: '3', day: 'Tuesday', startTime: '09:00', endTime: '10:30', subject: 'History', room: '204' },
];

const INITIAL_COURSES: Course[] = [
  { 
    id: '1', 
    name: 'Mathematics', 
    code: 'MATH101', 
    instructor: 'Dr. Alan Turing', 
    credits: 4, 
    description: 'Introduction to calculus and linear algebra.',
    topics: ['Limits', 'Derivatives', 'Integrals', 'Matrices']
  },
  { 
    id: '2', 
    name: 'Physics', 
    code: 'PHYS201', 
    instructor: 'Dr. Marie Curie', 
    credits: 4, 
    description: 'Fundamentals of mechanics and thermodynamics.',
    topics: ['Newton Laws', 'Energy', 'Heat', 'Entropy']
  },
  { 
    id: '3', 
    name: 'History', 
    code: 'HIST105', 
    instructor: 'Prof. Howard Zinn', 
    credits: 3, 
    description: 'World history from 1900 to present.',
    topics: ['WWI', 'WWII', 'Cold War', 'Globalization']
  },
];

const INITIAL_HALLS: ExamHall[] = [
  { id: '1', name: 'Hall A (Main Block)', capacity: 30 },
  { id: '2', name: 'Room 204', capacity: 20 },
  { id: '3', name: 'Science Lab 1', capacity: 15 },
];

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>(View.DASHBOARD);
  const [students, setStudents] = useState<Student[]>(INITIAL_STUDENTS);
  const [exams, setExams] = useState<Exam[]>(INITIAL_EXAMS);
  const [timetable, setTimetable] = useState<TimetableEntry[]>(INITIAL_TIMETABLE);
  const [courses, setCourses] = useState<Course[]>(INITIAL_COURSES);
  const [halls, setHalls] = useState<ExamHall[]>(INITIAL_HALLS);
  const [allocations, setAllocations] = useState<SeatAllocation[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const handleAddExam = (exam: Exam) => {
    setExams([...exams, exam]);
  };

  const handleAddTimetableEntry = (entry: TimetableEntry) => {
    setTimetable([...timetable, entry]);
  };

  const handleSetTimetable = (entries: TimetableEntry[]) => {
    setTimetable(entries);
  };

  const handleRemoveTimetableEntry = (id: string) => {
    setTimetable(timetable.filter(t => t.id !== id));
  };

  const handleAddCourse = (course: Course) => {
    setCourses([...courses, course]);
  };

  const handleUpdateCourse = (updatedCourse: Course) => {
    setCourses(courses.map(c => c.id === updatedCourse.id ? updatedCourse : c));
  };

  const handleAddStudent = (student: Student) => {
    setStudents([...students, student]);
  };

  const handleSaveAttendance = (date: string, records: Record<string, 'Present' | 'Absent' | 'Late'>) => {
    // Update student attendance percentages based on the new records
    // This is a simple heuristic simulation
    const updatedStudents = students.map(student => {
      const status = records[student.id];
      let newAttendance = student.attendance;
      
      if (status === 'Absent') {
        newAttendance = Math.max(0, newAttendance - 2); // Penalize 2%
      } else if (status === 'Late') {
        newAttendance = Math.max(0, newAttendance - 0.5); // Penalize 0.5%
      } else if (status === 'Present') {
        newAttendance = Math.min(100, newAttendance + 0.5); // Reward 0.5%
      }

      return {
        ...student,
        attendance: parseFloat(newAttendance.toFixed(1))
      };
    });
    setStudents(updatedStudents);
  };

  // Logistics Handlers
  const handleAddHall = (hall: ExamHall) => {
    setHalls([...halls, hall]);
  };

  const handleRemoveHall = (id: string) => {
    setHalls(halls.filter(h => h.id !== id));
  };

  const handleUpdateAllocations = (newAllocations: SeatAllocation[]) => {
    setAllocations(newAllocations);
  };

  const navItems = [
    { id: View.DASHBOARD, label: 'Dashboard', icon: LayoutDashboard },
    { id: View.COURSES, label: 'Courses', icon: BookOpen },
    { id: View.ATTENDANCE, label: 'Attendance', icon: ClipboardCheck },
    { id: View.STUDENTS, label: 'Students', icon: Users },
    { id: View.PROGRESS, label: 'Progress', icon: LineChart },
    { id: View.TIMETABLE, label: 'Timetable', icon: CalendarDays },
    { id: View.LOGISTICS, label: 'Logistics', icon: Map },
    { id: View.EXAMS, label: 'Exams & AI', icon: BookCheck },
  ];

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar */}
      <aside className={`${isSidebarOpen ? 'w-64' : 'w-20'} bg-slate-900 text-white transition-all duration-300 ease-in-out flex flex-col shadow-xl z-20`}>
        <div className="p-6 flex items-center justify-between">
          {isSidebarOpen ? (
            <div className="flex items-center space-x-2">
               <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center font-bold text-white text-lg">E</div>
               <span className="font-bold text-xl tracking-tight">EduCore AI</span>
            </div>
          ) : (
            <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center font-bold text-white text-lg mx-auto">E</div>
          )}
        </div>

        <nav className="flex-1 px-4 py-4 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setCurrentView(item.id)}
              className={`w-full flex items-center ${isSidebarOpen ? 'px-4' : 'justify-center px-0'} py-3 rounded-xl transition-all duration-200 group ${
                currentView === item.id 
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <item.icon className={`w-5 h-5 ${isSidebarOpen ? 'mr-3' : ''}`} />
              {isSidebarOpen && <span className="font-medium">{item.label}</span>}
              {!isSidebarOpen && (
                 <div className="fixed left-20 bg-slate-800 text-white text-xs px-2 py-1 rounded ml-2 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity">
                    {item.label}
                 </div>
              )}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800">
           <button 
             onClick={() => setIsSidebarOpen(!isSidebarOpen)}
             className="w-full flex items-center justify-center p-2 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
           >
             {isSidebarOpen ? (
               <div className="flex items-center space-x-3 w-full px-2">
                 <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-xs">AD</div>
                 <div className="text-left">
                   <p className="text-sm font-medium text-white">Admin User</p>
                   <p className="text-xs text-slate-500">School Admin</p>
                 </div>
                 <Settings className="w-4 h-4 ml-auto" />
               </div>
             ) : (
               <Settings className="w-5 h-5" />
             )}
           </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden bg-slate-50 relative">
        {/* Mobile Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 lg:hidden">
            <span className="font-bold text-lg text-slate-800">EduCore AI</span>
            <button className="p-2 text-slate-600">
               <Menu className="w-6 h-6" />
            </button>
        </header>

        {/* Dynamic View Content */}
        <div className="flex-1 overflow-y-auto p-6 lg:p-10">
          <div className="max-w-7xl mx-auto h-full">
            {currentView === View.DASHBOARD && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="mb-8">
                  <h1 className="text-2xl font-bold text-slate-900">Dashboard Overview</h1>
                  <p className="text-slate-500">Welcome back, here's what's happening today.</p>
                </div>
                <Dashboard students={students} exams={exams} />
              </div>
            )}
            
            {currentView === View.COURSES && (
               <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <Courses courses={courses} onAddCourse={handleAddCourse} onUpdateCourse={handleUpdateCourse} />
              </div>
            )}

            {currentView === View.ATTENDANCE && (
               <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <Attendance students={students} onSaveAttendance={handleSaveAttendance} />
              </div>
            )}

            {currentView === View.STUDENTS && (
               <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="mb-8">
                  <h1 className="text-2xl font-bold text-slate-900">Student Directory</h1>
                  <p className="text-slate-500">Manage student records and performance analysis.</p>
                </div>
                <Students students={students} onAddStudent={handleAddStudent} />
              </div>
            )}

            {currentView === View.PROGRESS && (
               <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 h-full">
                 <ProgressMonitoring students={students} />
              </div>
            )}

            {currentView === View.TIMETABLE && (
               <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <Timetable 
                  entries={timetable} 
                  onAddEntry={handleAddTimetableEntry} 
                  onSetEntries={handleSetTimetable}
                  onRemoveEntry={handleRemoveTimetableEntry}
                />
              </div>
            )}

            {currentView === View.LOGISTICS && (
               <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 h-full">
                 <ExamLogistics 
                    exams={exams}
                    students={students}
                    halls={halls}
                    allocations={allocations}
                    onAddHall={handleAddHall}
                    onRemoveHall={handleRemoveHall}
                    onUpdateAllocations={handleUpdateAllocations}
                 />
              </div>
            )}
            
            {currentView === View.EXAMS && (
               <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 h-full">
                 <div className="mb-8">
                    <h1 className="text-2xl font-bold text-slate-900">Exams & Assessment</h1>
                    <p className="text-slate-500">Generate new assessments using AI.</p>
                 </div>
                <ExamManager exams={exams} onAddExam={handleAddExam} />
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;