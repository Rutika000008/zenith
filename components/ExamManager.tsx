import React, { useState } from 'react';
import { generateExamQuestions } from '../services/geminiService';
import { Exam, Question } from '../types';
import { Sparkles, Save, CheckCircle, Loader2, BookOpen, AlertCircle, Calendar, Clock, Plus } from 'lucide-react';

interface ExamManagerProps {
  exams: Exam[];
  onAddExam: (exam: Exam) => void;
}

const ExamManager: React.FC<ExamManagerProps> = ({ exams, onAddExam }) => {
  const [activeTab, setActiveTab] = useState<'list' | 'create'>('list');
  const [loading, setLoading] = useState(false);
  
  // Form State
  const [subject, setSubject] = useState('');
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState('Medium');
  const [examDate, setExamDate] = useState(new Date().toISOString().split('T')[0]);
  const [examTime, setExamTime] = useState('09:00');
  const [generatedQuestions, setGeneratedQuestions] = useState<Question[]>([]);

  const handleGenerate = async () => {
    if (!subject || !topic) return;
    setLoading(true);
    try {
      const questions = await generateExamQuestions(subject, topic, difficulty);
      setGeneratedQuestions(questions);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveExam = () => {
    const newExam: Exam = {
      id: Date.now().toString(),
      subject,
      topic,
      date: `${examDate} ${examTime}`,
      status: 'Scheduled',
      questions: generatedQuestions,
    };
    onAddExam(newExam);
    resetForm();
  };

  const handleQuickSchedule = () => {
    const newExam: Exam = {
      id: Date.now().toString(),
      subject,
      topic: topic || 'General Assessment',
      date: `${examDate} ${examTime}`,
      status: 'Scheduled',
      questions: [],
    };
    onAddExam(newExam);
    resetForm();
  };

  const resetForm = () => {
    setGeneratedQuestions([]);
    setSubject('');
    setTopic('');
    setExamDate(new Date().toISOString().split('T')[0]);
    setExamTime('09:00');
    setActiveTab('list');
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    if (dateStr.includes(' ')) {
        const [d, t] = dateStr.split(' ');
        return (
            <div className="flex flex-col">
                <span className="font-medium text-slate-700">{d}</span>
                <span className="text-xs text-slate-500 flex items-center">
                    <Clock className="w-3 h-3 mr-1" /> {t}
                </span>
            </div>
        );
    }
    return dateStr;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">Examination Management</h2>
        <div className="flex space-x-2">
           <button
            onClick={() => setActiveTab('list')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'list' ? 'bg-slate-800 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}`}
          >
            Exam List
          </button>
          <button
            onClick={() => setActiveTab('create')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center space-x-2 ${activeTab === 'create' ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}`}
          >
            <Plus className="w-4 h-4" />
            <span>Schedule New Exam</span>
          </button>
        </div>
      </div>

      {activeTab === 'list' ? (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-slate-900 font-semibold border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">Subject</th>
                <th className="px-6 py-4">Topic</th>
                <th className="px-6 py-4">Date & Time</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {exams.map((exam) => (
                <tr key={exam.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-medium text-slate-900">{exam.subject}</td>
                  <td className="px-6 py-4">{exam.topic}</td>
                  <td className="px-6 py-4">{formatDate(exam.date)}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      exam.status === 'Completed' ? 'bg-green-100 text-green-800' :
                      exam.status === 'Scheduled' ? 'bg-blue-100 text-blue-800' :
                      'bg-slate-100 text-slate-800'
                    }`}>
                      {exam.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button className="text-blue-600 hover:text-blue-700 font-medium">View</button>
                  </td>
                </tr>
              ))}
              {exams.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                    No exams scheduled yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-in fade-in zoom-in duration-300">
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center space-x-2">
                <BookOpen className="w-5 h-5 text-blue-600" />
                <span>Exam Details</span>
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Subject</label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g. Mathematics"
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Topic</label>
                  <input
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="e.g. Calculus: Derivatives"
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
                        <div className="relative">
                            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                                type="date"
                                value={examDate}
                                onChange={(e) => setExamDate(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Time</label>
                        <div className="relative">
                            <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                                type="time"
                                value={examTime}
                                onChange={(e) => setExamTime(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                            />
                        </div>
                    </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Difficulty</label>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-white"
                  >
                    <option>Easy</option>
                    <option>Medium</option>
                    <option>Hard</option>
                  </select>
                </div>
                
                <div className="flex gap-3 pt-2">
                    <button
                        onClick={handleQuickSchedule}
                        disabled={!subject || !examDate}
                        className="flex-1 py-3 bg-white text-slate-700 border border-slate-300 rounded-lg font-semibold hover:bg-slate-50 transition-colors disabled:opacity-50"
                    >
                        Schedule Only
                    </button>
                    <button
                        onClick={handleGenerate}
                        disabled={loading || !subject || !topic}
                        className="flex-1 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center space-x-2"
                    >
                        {loading ? (
                            <>
                            <Loader2 className="w-5 h-5 animate-spin" />
                            <span>Generating...</span>
                            </>
                        ) : (
                            <>
                            <Sparkles className="w-5 h-5" />
                            <span>Generate & Schedule</span>
                            </>
                        )}
                    </button>
                </div>
              </div>
            </div>

             {/* Tips Section */}
             <div className="bg-blue-50 border border-blue-100 p-5 rounded-xl">
                <div className="flex items-start space-x-3">
                    <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div>
                        <h4 className="font-semibold text-blue-900 text-sm">Scheduling Assistant</h4>
                        <p className="text-sm text-blue-700 mt-1">
                            Use "Schedule Only" to add an exam to the calendar without questions. Use "Generate & Schedule" to create AI-powered questions instantly.
                        </p>
                    </div>
                </div>
             </div>
          </div>

          <div className="space-y-6">
             {generatedQuestions.length > 0 ? (
               <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-full flex flex-col">
                  <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-semibold text-slate-800">Preview Exam</h3>
                      <span className="text-xs font-mono bg-slate-100 px-2 py-1 rounded text-slate-500">{generatedQuestions.length} Questions</span>
                  </div>
                  
                  <div className="flex-1 overflow-y-auto max-h-[500px] space-y-6 pr-2">
                    {generatedQuestions.map((q, idx) => (
                      <div key={q.id} className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                        <p className="font-medium text-slate-900 mb-3"><span className="text-blue-600 mr-2">{idx + 1}.</span>{q.text}</p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {q.options.map((opt, oIdx) => (
                            <div 
                              key={oIdx} 
                              className={`px-3 py-2 rounded text-sm ${oIdx === q.correctAnswer ? 'bg-green-100 text-green-800 border border-green-200' : 'bg-white border border-slate-200 text-slate-600'}`}
                            >
                              {String.fromCharCode(65 + oIdx)}. {opt}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="pt-6 mt-6 border-t border-slate-100">
                     <button
                        onClick={handleSaveExam}
                        className="w-full py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors flex justify-center items-center space-x-2"
                      >
                        <Save className="w-5 h-5" />
                        <span>Confirm Schedule</span>
                      </button>
                  </div>
               </div>
             ) : (
                <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-xl h-full flex flex-col items-center justify-center p-12 text-center text-slate-400">
                   <Calendar className="w-12 h-12 mb-4 text-slate-300" />
                   <p className="font-medium">No Questions Generated</p>
                   <p className="text-sm mt-1 max-w-xs">
                       Fill out the details on the left. Click "Generate & Schedule" to see AI questions here, or "Schedule Only" to skip generation.
                   </p>
                </div>
             )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ExamManager;