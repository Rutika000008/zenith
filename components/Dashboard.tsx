import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell 
} from 'recharts';
import { Users, BookOpen, GraduationCap, TrendingUp, Calendar } from 'lucide-react';
import { Student, Exam } from '../types';

interface DashboardProps {
  students: Student[];
  exams: Exam[];
}

const COLORS = ['#0ea5e9', '#22c55e', '#f59e0b', '#ef4444'];

const Dashboard: React.FC<DashboardProps> = ({ students, exams }) => {
  // Mock calculations for dashboard
  const averageGPA = students.reduce((acc, curr) => acc + curr.gpa, 0) / students.length;
  const activeExams = exams.filter(e => e.status !== 'Completed').length;
  
  const gpaDistribution = [
    { name: '4.0 - 3.5', value: students.filter(s => s.gpa >= 3.5).length },
    { name: '3.4 - 2.5', value: students.filter(s => s.gpa < 3.5 && s.gpa >= 2.5).length },
    { name: '2.4 - 1.5', value: students.filter(s => s.gpa < 2.5 && s.gpa >= 1.5).length },
    { name: '< 1.5', value: students.filter(s => s.gpa < 1.5).length },
  ];

  const attendanceData = students.slice(0, 6).map(s => ({
    name: s.name.split(' ')[0],
    attendance: s.attendance,
  }));

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">Total Students</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{students.length}</h3>
            <span className="text-xs text-green-600 font-medium flex items-center mt-2">
              <TrendingUp className="w-3 h-3 mr-1" /> +12% this month
            </span>
          </div>
          <div className="p-3 bg-blue-50 rounded-lg text-blue-600">
            <Users className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">Average GPA</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{averageGPA.toFixed(2)}</h3>
             <span className="text-xs text-slate-400 font-medium mt-2 block">
              Across all grades
            </span>
          </div>
          <div className="p-3 bg-green-50 rounded-lg text-green-600">
            <GraduationCap className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">Active Exams</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{activeExams}</h3>
            <span className="text-xs text-orange-600 font-medium flex items-center mt-2">
              2 starting today
            </span>
          </div>
          <div className="p-3 bg-orange-50 rounded-lg text-orange-600">
            <BookOpen className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-start justify-between">
            <div>
                <p className="text-sm font-medium text-slate-500">Upcoming Events</p>
                <h3 className="text-2xl font-bold text-slate-900 mt-1">4</h3>
                 <span className="text-xs text-slate-400 font-medium mt-2 block">
                  Next 7 days
                </span>
            </div>
            <div className="p-3 bg-purple-50 rounded-lg text-purple-600">
                <Calendar className="w-6 h-6" />
            </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-800 mb-6">GPA Distribution</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={gpaDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="value"
                >
                  {gpaDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  itemStyle={{ color: '#1e293b', fontSize: '14px', fontWeight: '500' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center space-x-6 mt-4">
             {gpaDistribution.map((entry, index) => (
                 <div key={index} className="flex items-center space-x-2">
                     <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                     <span className="text-xs text-slate-600 font-medium">{entry.name}</span>
                 </div>
             ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Student Attendance Overview</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={attendanceData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                <Tooltip 
                   cursor={{ fill: '#f1f5f9' }}
                   contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="attendance" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
