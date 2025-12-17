import React, { useState, useEffect } from 'react';
import { Student, AcademicReport } from '../types';
import { generateAcademicReport } from '../services/geminiService';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis 
} from 'recharts';
import { TrendingUp, User, BrainCircuit, AlertCircle, Loader2, Sparkles, BookOpen } from 'lucide-react';

interface ProgressMonitoringProps {
  students: Student[];
}

// Helper to generate mock subject scores based on GPA
const getMockSubjects = (gpa: number) => {
  const baseScore = (gpa / 4.0) * 100;
  // Add some variance
  return {
    Mathematics: Math.min(100, Math.round(baseScore + (Math.random() * 10 - 5))),
    Physics: Math.min(100, Math.round(baseScore + (Math.random() * 15 - 10))),
    Literature: Math.min(100, Math.round(baseScore + (Math.random() * 20 - 5))),
    History: Math.min(100, Math.round(baseScore + (Math.random() * 10 - 2))),
    Chemistry: Math.min(100, Math.round(baseScore + (Math.random() * 15 - 8))),
    "Computer Science": Math.min(100, Math.round(baseScore + (Math.random() * 10 + 2))),
  };
};

const ProgressMonitoring: React.FC<ProgressMonitoringProps> = ({ students }) => {
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  const [report, setReport] = useState<AcademicReport | null>(null);
  const [loading, setLoading] = useState(false);

  // Mock Data States
  const [historyData, setHistoryData] = useState<any[]>([]);
  const [subjectData, setSubjectData] = useState<any[]>([]);
  const [currentSubjects, setCurrentSubjects] = useState<Record<string, number>>({});

  const selectedStudent = students.find(s => s.id === selectedStudentId);

  useEffect(() => {
    if (selectedStudent) {
      // Reset Report
      setReport(null);

      // Generate Mock History Data
      const currentGpa = selectedStudent.gpa;
      const history = [
        { term: 'Term 1', gpa: Math.max(0, currentGpa - 0.4 + Math.random() * 0.2) },
        { term: 'Term 2', gpa: Math.max(0, currentGpa - 0.2 + Math.random() * 0.2) },
        { term: 'Term 3', gpa: Math.max(0, currentGpa - 0.1 + Math.random() * 0.1) },
        { term: 'Current', gpa: currentGpa },
      ].map(h => ({ ...h, gpa: parseFloat(h.gpa.toFixed(2)) }));
      setHistoryData(history);

      // Generate Mock Subject Data
      const subjects = getMockSubjects(currentGpa);
      setCurrentSubjects(subjects);
      
      const radarData = Object.keys(subjects).map(subject => ({
        subject,
        A: subjects[subject as keyof typeof subjects],
        fullMark: 100,
      }));
      setSubjectData(radarData);
    }
  }, [selectedStudent]);

  const handleGenerateReport = async () => {
    if (!selectedStudent) return;
    setLoading(true);
    try {
      const result = await generateAcademicReport(
        selectedStudent.name,
        selectedStudent.grade,
        selectedStudent.gpa,
        selectedStudent.attendance,
        currentSubjects
      );
      setReport(result);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 h-full flex flex-col">
       {/* Header */}
       <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
           <h2 className="text-2xl font-bold text-slate-800">Academic Progress Monitoring</h2>
           <p className="text-slate-500">Track performance trends and generate detailed reports.</p>
        </div>
        
        <div className="w-full sm:w-64">
           <select 
             className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white shadow-sm"
             value={selectedStudentId}
             onChange={(e) => setSelectedStudentId(e.target.value)}
           >
             <option value="">Select a student...</option>
             {students.map(s => (
               <option key={s.id} value={s.id}>{s.name} ({s.grade})</option>
             ))}
           </select>
        </div>
      </div>

      {!selectedStudent ? (
        <div className="flex-1 flex flex-col items-center justify-center bg-white rounded-xl border border-dashed border-slate-300 p-12 text-center animate-in fade-in zoom-in duration-300">
           <div className="bg-blue-50 p-4 rounded-full mb-4">
             <TrendingUp className="w-10 h-10 text-blue-500" />
           </div>
           <h3 className="text-lg font-semibold text-slate-800">No Student Selected</h3>
           <p className="text-slate-500 max-w-sm mt-2">
             Please select a student from the dropdown above to view their academic progress, charts, and generate AI reports.
           </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          
          {/* Left Column: Charts */}
          <div className="xl:col-span-2 space-y-6">
             {/* Info Cards */}
             <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center space-x-3">
                   <div className="p-3 bg-blue-50 text-blue-600 rounded-lg"><User className="w-5 h-5" /></div>
                   <div>
                      <p className="text-xs text-slate-500 font-medium">Student</p>
                      <p className="font-bold text-slate-800">{selectedStudent.name}</p>
                   </div>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center space-x-3">
                   <div className="p-3 bg-green-50 text-green-600 rounded-lg"><TrendingUp className="w-5 h-5" /></div>
                   <div>
                      <p className="text-xs text-slate-500 font-medium">Current GPA</p>
                      <p className="font-bold text-slate-800">{selectedStudent.gpa.toFixed(2)}</p>
                   </div>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center space-x-3">
                   <div className="p-3 bg-purple-50 text-purple-600 rounded-lg"><BookOpen className="w-5 h-5" /></div>
                   <div>
                      <p className="text-xs text-slate-500 font-medium">Attendance</p>
                      <p className="font-bold text-slate-800">{selectedStudent.attendance}%</p>
                   </div>
                </div>
             </div>

             {/* Charts */}
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                   <h3 className="font-semibold text-slate-800 mb-4">GPA Trend</h3>
                   <div className="h-[250px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                         <LineChart data={historyData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                            <XAxis dataKey="term" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                            <YAxis domain={[0, 4]} axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                            <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                            <Line type="monotone" dataKey="gpa" stroke="#3b82f6" strokeWidth={3} dot={{r: 4, fill: '#3b82f6', strokeWidth: 2, stroke: '#fff'}} activeDot={{r: 6}} />
                         </LineChart>
                      </ResponsiveContainer>
                   </div>
                </div>

                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                   <h3 className="font-semibold text-slate-800 mb-4">Subject Performance</h3>
                   <div className="h-[250px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                         <RadarChart cx="50%" cy="50%" outerRadius="70%" data={subjectData}>
                            <PolarGrid stroke="#e2e8f0" />
                            <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 10 }} />
                            <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                            <Radar name="Score" dataKey="A" stroke="#8b5cf6" strokeWidth={2} fill="#8b5cf6" fillOpacity={0.3} />
                            <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                         </RadarChart>
                      </ResponsiveContainer>
                   </div>
                </div>
             </div>
          </div>

          {/* Right Column: AI Report */}
          <div className="xl:col-span-1 h-full">
             <div className="bg-white rounded-xl border border-slate-200 shadow-sm h-full flex flex-col overflow-hidden">
                <div className="p-5 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                   <div className="flex items-center space-x-2">
                      <BrainCircuit className="w-5 h-5 text-purple-600" />
                      <h3 className="font-bold text-slate-800">AI Progress Insight</h3>
                   </div>
                </div>
                
                <div className="flex-1 p-6 overflow-y-auto">
                   {!report ? (
                      <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                         <div className="w-16 h-16 bg-purple-50 rounded-full flex items-center justify-center">
                            <Sparkles className="w-8 h-8 text-purple-400" />
                         </div>
                         <div className="max-w-xs">
                           <h4 className="font-medium text-slate-800 mb-1">Generate Detailed Report</h4>
                           <p className="text-sm text-slate-500">
                             Use Gemini AI to analyze {selectedStudent.name}'s performance data, trends, and strengths.
                           </p>
                         </div>
                         <button 
                           onClick={handleGenerateReport}
                           disabled={loading}
                           className="px-6 py-2.5 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition-all shadow-lg shadow-purple-200 flex items-center space-x-2 disabled:opacity-70 disabled:cursor-not-allowed"
                         >
                            {loading ? (
                              <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                <span>Analyzing...</span>
                              </>
                            ) : (
                              <>
                                <Sparkles className="w-4 h-4" />
                                <span>Generate Report</span>
                              </>
                            )}
                         </button>
                      </div>
                   ) : (
                      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
                         <div>
                            <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-2">Overall Assessment</h4>
                            <p className="text-slate-700 text-sm leading-relaxed">{report.overallAssessment}</p>
                         </div>
                         
                         <div>
                            <h4 className="text-sm font-semibold text-green-600 uppercase tracking-wider mb-2 flex items-center">
                               <TrendingUp className="w-4 h-4 mr-1.5" /> Key Strengths
                            </h4>
                            <ul className="space-y-2">
                               {report.strengths.map((s, i) => (
                                  <li key={i} className="text-sm text-slate-700 flex items-start">
                                     <span className="mr-2 text-green-500">•</span> {s}
                                  </li>
                               ))}
                            </ul>
                         </div>

                         <div>
                            <h4 className="text-sm font-semibold text-orange-600 uppercase tracking-wider mb-2 flex items-center">
                               <AlertCircle className="w-4 h-4 mr-1.5" /> Areas for Improvement
                            </h4>
                            <ul className="space-y-2">
                               {report.areasForImprovement.map((s, i) => (
                                  <li key={i} className="text-sm text-slate-700 flex items-start">
                                     <span className="mr-2 text-orange-500">•</span> {s}
                                  </li>
                               ))}
                            </ul>
                         </div>

                         <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                            <h4 className="text-sm font-bold text-blue-800 mb-1">Semester Outlook</h4>
                            <p className="text-sm text-blue-700">{report.semesterOutlook}</p>
                         </div>

                         <button 
                           onClick={handleGenerateReport} 
                           disabled={loading}
                           className="w-full py-2 text-xs text-purple-600 hover:text-purple-800 font-medium border border-purple-200 rounded hover:bg-purple-50 transition-colors"
                         >
                            {loading ? 'Regenerating...' : 'Regenerate Analysis'}
                         </button>
                      </div>
                   )}
                </div>
             </div>
          </div>

        </div>
      )}
    </div>
  );
};

export default ProgressMonitoring;
