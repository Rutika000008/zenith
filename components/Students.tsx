import React, { useState } from 'react';
import { Student, AIAnalysisResult } from '../types';
import { analyzeStudentPerformance } from '../services/geminiService';
import { Search, UserPlus, FileText, TrendingUp, AlertTriangle, Loader2, X, Mail, GraduationCap, Activity } from 'lucide-react';

interface StudentsProps {
  students: Student[];
  onAddStudent: (student: Student) => void;
}

const Students: React.FC<StudentsProps> = ({ students, onAddStudent }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [analysis, setAnalysis] = useState<AIAnalysisResult | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);

  // Registration Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    grade: '',
    gpa: '4.0',
    attendance: '100',
    status: 'Active'
  });

  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAnalyze = async (student: Student) => {
    setAnalyzing(true);
    setSelectedStudent(student);
    setAnalysis(null);
    try {
      // Mocking more detailed data for the AI analysis prompt based on the student object
      const detailedData = {
         name: student.name,
         currentGPA: student.gpa,
         attendance: student.attendance,
         recentGrades: {
            Math: student.gpa > 3.5 ? 'A' : student.gpa > 2.5 ? 'B' : 'C',
            Science: student.gpa > 3.0 ? 'A-' : 'C+',
            History: 'B+'
         },
         participationScore: student.attendance > 90 ? 'High' : 'Low'
      };
      const result = await analyzeStudentPerformance(detailedData);
      setAnalysis(result);
    } catch (error) {
        console.error("Analysis failed", error);
    } finally {
      setAnalyzing(false);
    }
  };

  const closeAnalysis = () => {
    setSelectedStudent(null);
    setAnalysis(null);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmitRegistration = (e: React.FormEvent) => {
    e.preventDefault();
    const newStudent: Student = {
      id: Date.now().toString(),
      name: formData.name,
      email: formData.email,
      grade: formData.grade,
      gpa: parseFloat(formData.gpa),
      attendance: parseFloat(formData.attendance),
      status: formData.status as 'Active' | 'At Risk' | 'Inactive'
    };
    onAddStudent(newStudent);
    setShowAddModal(false);
    setFormData({ name: '', email: '', grade: '', gpa: '4.0', attendance: '100', status: 'Active' });
  };

  return (
    <div className="space-y-6 relative">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="relative flex-1 max-w-md w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search students..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none shadow-sm"
          />
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors shadow-sm w-full sm:w-auto justify-center"
        >
          <UserPlus className="w-4 h-4" />
          <span>Admit New Student</span>
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-slate-900 font-semibold border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">Name</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">GPA</th>
                <th className="px-6 py-4">Attendance</th>
                <th className="px-6 py-4 text-right">Performance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStudents.map((student) => (
                <tr key={student.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div>
                      <div className="font-medium text-slate-900">{student.name}</div>
                      <div className="text-xs text-slate-500">{student.email}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      student.status === 'Active' ? 'bg-green-100 text-green-800' :
                      student.status === 'At Risk' ? 'bg-red-100 text-red-800' :
                      'bg-slate-100 text-slate-800'
                    }`}>
                      {student.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-mono">{student.gpa.toFixed(1)}</td>
                  <td className="px-6 py-4">
                     <div className="w-full max-w-[100px] bg-slate-200 rounded-full h-1.5 dark:bg-slate-200">
                        <div className={`h-1.5 rounded-full ${student.attendance >= 90 ? 'bg-green-500' : student.attendance >= 75 ? 'bg-yellow-500' : 'bg-red-500'}`} style={{ width: `${student.attendance}%` }}></div>
                     </div>
                     <span className="text-xs mt-1 block">{student.attendance}%</span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => handleAnalyze(student)}
                      className="text-blue-600 hover:text-blue-800 hover:bg-blue-50 px-3 py-1 rounded-md text-xs font-semibold transition-colors flex items-center justify-end space-x-1 ml-auto"
                    >
                      <TrendingUp className="w-3 h-3" />
                      <span>Analyze</span>
                    </button>
                  </td>
                </tr>
              ))}
              {filteredStudents.length === 0 && (
                <tr>
                   <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                      No students found matching your search.
                   </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Registration Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
           <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full animate-in fade-in zoom-in duration-200">
              <div className="flex justify-between items-center p-6 border-b border-slate-100">
                 <div className="flex items-center space-x-2">
                    <div className="bg-blue-100 p-2 rounded-lg text-blue-600">
                       <UserPlus className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-800">Student Admission</h3>
                      <p className="text-xs text-slate-500">Register a new student to the system</p>
                    </div>
                 </div>
                 <button onClick={() => setShowAddModal(false)}><X className="w-5 h-5 text-slate-400 hover:text-slate-600" /></button>
              </div>
              
              <form onSubmit={handleSubmitRegistration} className="p-6 space-y-4">
                 <div className="space-y-4">
                    <div>
                       <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                       <div className="relative">
                          <UserPlus className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                          <input 
                             required 
                             name="name"
                             type="text" 
                             value={formData.name} 
                             onChange={handleInputChange}
                             className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                             placeholder="e.g. John Doe" 
                          />
                       </div>
                    </div>

                    <div>
                       <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                       <div className="relative">
                          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                          <input 
                             required 
                             name="email"
                             type="email" 
                             value={formData.email} 
                             onChange={handleInputChange}
                             className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                             placeholder="e.g. john.doe@uni.edu" 
                          />
                       </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                       <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">Grade/Year</label>
                          <input 
                             required 
                             name="grade"
                             type="text" 
                             value={formData.grade} 
                             onChange={handleInputChange}
                             className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                             placeholder="e.g. A, Senior" 
                          />
                       </div>
                       <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">Admission Status</label>
                          <select 
                             name="status"
                             value={formData.status}
                             onChange={handleInputChange}
                             className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                          >
                             <option value="Active">Active</option>
                             <option value="Inactive">Inactive</option>
                             <option value="At Risk">Probation/At Risk</option>
                          </select>
                       </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                       <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">Starting GPA</label>
                          <div className="relative">
                             <GraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                             <input 
                                required 
                                name="gpa"
                                type="number" 
                                step="0.1"
                                max="4.0"
                                min="0"
                                value={formData.gpa} 
                                onChange={handleInputChange}
                                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                             />
                          </div>
                       </div>
                       <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">Attendance (%)</label>
                          <div className="relative">
                             <Activity className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                             <input 
                                required 
                                name="attendance"
                                type="number"
                                min="0"
                                max="100" 
                                value={formData.attendance} 
                                onChange={handleInputChange}
                                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                             />
                          </div>
                       </div>
                    </div>
                 </div>

                 <div className="flex gap-3 justify-end pt-4 border-t border-slate-100 mt-2">
                    <button 
                       type="button" 
                       onClick={() => setShowAddModal(false)}
                       className="px-4 py-2 text-slate-600 font-medium hover:bg-slate-100 rounded-lg transition-colors"
                    >
                       Cancel
                    </button>
                    <button 
                       type="submit" 
                       className="px-4 py-2 bg-blue-600 text-white font-medium hover:bg-blue-700 rounded-lg transition-colors shadow-lg shadow-blue-200"
                    >
                       Confirm Admission
                    </button>
                 </div>
              </form>
           </div>
        </div>
      )}

      {/* Analysis Modal/Overlay */}
      {selectedStudent && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
           <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in duration-200">
              <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50 rounded-t-2xl">
                 <div>
                    <h3 className="text-xl font-bold text-slate-800">Performance Analysis</h3>
                    <p className="text-slate-500 text-sm">Target: {selectedStudent.name}</p>
                 </div>
                 <button onClick={closeAnalysis} className="text-slate-400 hover:text-slate-600">
                    <X className="w-6 h-6" />
                 </button>
              </div>
              
              <div className="p-6">
                 {analyzing ? (
                    <div className="flex flex-col items-center justify-center py-12 text-slate-500">
                        <Loader2 className="w-10 h-10 animate-spin text-blue-600 mb-3" />
                        <p>Consulting with AI...</p>
                    </div>
                 ) : analysis ? (
                    <div className="space-y-6">
                       <div className={`p-4 rounded-lg border ${
                          analysis.riskLevel === 'High' ? 'bg-red-50 border-red-200' :
                          analysis.riskLevel === 'Medium' ? 'bg-yellow-50 border-yellow-200' :
                          'bg-green-50 border-green-200'
                       }`}>
                          <div className="flex items-center space-x-2 mb-2">
                             <AlertTriangle className={`w-5 h-5 ${
                                analysis.riskLevel === 'High' ? 'text-red-600' :
                                analysis.riskLevel === 'Medium' ? 'text-yellow-600' :
                                'text-green-600'
                             }`} />
                             <span className={`font-bold ${
                                analysis.riskLevel === 'High' ? 'text-red-800' :
                                analysis.riskLevel === 'Medium' ? 'text-yellow-800' :
                                'text-green-800'
                             }`}>Risk Assessment: {analysis.riskLevel}</span>
                          </div>
                          <p className="text-slate-700 text-sm leading-relaxed">
                             {analysis.summary}
                          </p>
                       </div>

                       <div>
                          <h4 className="font-semibold text-slate-800 mb-3 flex items-center space-x-2">
                             <FileText className="w-4 h-4 text-blue-500" />
                             <span>AI Recommendations</span>
                          </h4>
                          <ul className="space-y-3">
                             {analysis.recommendations.map((rec, i) => (
                                <li key={i} className="flex items-start space-x-3 bg-slate-50 p-3 rounded-lg text-sm text-slate-700">
                                   <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold mt-0.5">{i + 1}</span>
                                   <span>{rec}</span>
                                </li>
                             ))}
                          </ul>
                       </div>
                    </div>
                 ) : (
                    <div className="text-center py-12 text-red-500">Analysis failed to load.</div>
                 )}
              </div>
              <div className="p-4 border-t border-slate-100 bg-slate-50 rounded-b-2xl flex justify-end">
                  <button onClick={closeAnalysis} className="px-4 py-2 bg-white border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 font-medium">
                     Close
                  </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default Students;