import React, { useState, useEffect } from 'react';
import { Student } from '../types';
import { Calendar, CheckCircle, XCircle, Clock, Save, Search, UserCheck, PieChart } from 'lucide-react';

interface AttendanceProps {
  students: Student[];
  onSaveAttendance: (date: string, records: Record<string, 'Present' | 'Absent' | 'Late'>) => void;
}

const Attendance: React.FC<AttendanceProps> = ({ students, onSaveAttendance }) => {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [statusMap, setStatusMap] = useState<Record<string, 'Present' | 'Absent' | 'Late'>>({});
  const [searchTerm, setSearchTerm] = useState('');
  const [isSaved, setIsSaved] = useState(false);

  // Initialize all students as 'Present' by default when component mounts
  useEffect(() => {
    const initial: Record<string, 'Present' | 'Absent' | 'Late'> = {};
    students.forEach(s => initial[s.id] = 'Present');
    setStatusMap(initial);
  }, [students]);

  const handleStatusChange = (studentId: string, status: 'Present' | 'Absent' | 'Late') => {
    setStatusMap(prev => ({
      ...prev,
      [studentId]: status
    }));
    setIsSaved(false);
  };

  const handleSave = () => {
    onSaveAttendance(date, statusMap);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const markAll = (status: 'Present' | 'Absent') => {
    const newMap = { ...statusMap };
    filteredStudents.forEach(s => newMap[s.id] = status);
    setStatusMap(newMap);
    setIsSaved(false);
  };

  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.grade.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const stats = {
    Present: Object.values(statusMap).filter(s => s === 'Present').length,
    Absent: Object.values(statusMap).filter(s => s === 'Absent').length,
    Late: Object.values(statusMap).filter(s => s === 'Late').length,
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
           <h2 className="text-2xl font-bold text-slate-800">Attendance Tracking</h2>
           <p className="text-slate-500">Record daily attendance for students.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto bg-white p-2 rounded-xl border border-slate-200 shadow-sm">
             <div className="flex items-center px-3 border-r border-slate-200">
               <Calendar className="w-5 h-5 text-slate-400 mr-2" />
               <input 
                 type="date" 
                 value={date} 
                 onChange={(e) => setDate(e.target.value)}
                 className="outline-none text-slate-700 font-medium bg-transparent"
               />
             </div>
             <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search student..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 rounded-lg bg-slate-50 focus:bg-white border border-transparent focus:border-blue-300 outline-none transition-colors"
                />
             </div>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-green-100 shadow-sm flex items-center justify-between">
           <div>
             <p className="text-xs font-semibold text-green-600 uppercase">Present</p>
             <h4 className="text-2xl font-bold text-slate-800">{stats.Present}</h4>
           </div>
           <div className="w-10 h-10 bg-green-50 rounded-full flex items-center justify-center text-green-600">
             <UserCheck className="w-6 h-6" />
           </div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-red-100 shadow-sm flex items-center justify-between">
           <div>
             <p className="text-xs font-semibold text-red-600 uppercase">Absent</p>
             <h4 className="text-2xl font-bold text-slate-800">{stats.Absent}</h4>
           </div>
           <div className="w-10 h-10 bg-red-50 rounded-full flex items-center justify-center text-red-600">
             <XCircle className="w-6 h-6" />
           </div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-yellow-100 shadow-sm flex items-center justify-between">
           <div>
             <p className="text-xs font-semibold text-yellow-600 uppercase">Late</p>
             <h4 className="text-2xl font-bold text-slate-800">{stats.Late}</h4>
           </div>
           <div className="w-10 h-10 bg-yellow-50 rounded-full flex items-center justify-center text-yellow-600">
             <Clock className="w-6 h-6" />
           </div>
        </div>
      </div>

      {/* Main List */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
           <h3 className="font-semibold text-slate-800">Class List</h3>
           <div className="text-xs flex space-x-2">
             <button onClick={() => markAll('Present')} className="text-blue-600 hover:underline">Mark All Present</button>
             <span className="text-slate-300">|</span>
             <button onClick={() => markAll('Absent')} className="text-red-600 hover:underline">Mark All Absent</button>
           </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-white text-slate-500 font-medium border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 w-1/3">Student Name</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Current Attendance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredStudents.map((student) => {
                const currentStatus = statusMap[student.id] || 'Present';
                return (
                  <tr key={student.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div>
                        <div className="font-semibold text-slate-800">{student.name}</div>
                        <div className="text-xs text-slate-500">{student.id} • {student.grade}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex bg-slate-100 rounded-lg p-1 w-fit">
                        <button
                          onClick={() => handleStatusChange(student.id, 'Present')}
                          className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                            currentStatus === 'Present' 
                              ? 'bg-white text-green-700 shadow-sm ring-1 ring-black/5' 
                              : 'text-slate-500 hover:text-slate-700'
                          }`}
                        >
                          Present
                        </button>
                        <button
                          onClick={() => handleStatusChange(student.id, 'Late')}
                          className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                            currentStatus === 'Late' 
                              ? 'bg-white text-yellow-700 shadow-sm ring-1 ring-black/5' 
                              : 'text-slate-500 hover:text-slate-700'
                          }`}
                        >
                          Late
                        </button>
                        <button
                          onClick={() => handleStatusChange(student.id, 'Absent')}
                          className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                            currentStatus === 'Absent' 
                              ? 'bg-white text-red-700 shadow-sm ring-1 ring-black/5' 
                              : 'text-slate-500 hover:text-slate-700'
                          }`}
                        >
                          Absent
                        </button>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                       <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          student.attendance >= 90 ? 'bg-green-100 text-green-800' :
                          student.attendance >= 75 ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                       }`}>
                         {student.attendance}%
                       </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex justify-end pt-4">
        <button
          onClick={handleSave}
          className={`flex items-center space-x-2 px-8 py-3 rounded-xl font-bold text-white transition-all transform active:scale-95 ${
            isSaved ? 'bg-green-600 hover:bg-green-700' : 'bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-200'
          }`}
        >
           {isSaved ? <CheckCircle className="w-5 h-5" /> : <Save className="w-5 h-5" />}
           <span>{isSaved ? 'Saved Successfully' : 'Save Attendance'}</span>
        </button>
      </div>
    </div>
  );
};

export default Attendance;