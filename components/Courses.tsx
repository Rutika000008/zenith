import React, { useState } from 'react';
import { Course } from '../types';
import { generateCourseDetails, generateSyllabus } from '../services/geminiService';
import { Search, Plus, Sparkles, Book, User, Loader2, X, GraduationCap, FileText, ChevronRight, Calendar } from 'lucide-react';

interface CoursesProps {
  courses: Course[];
  onAddCourse: (course: Course) => void;
  onUpdateCourse: (course: Course) => void;
}

const Courses: React.FC<CoursesProps> = ({ courses, onAddCourse, onUpdateCourse }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [generating, setGenerating] = useState(false);
  const [generatingSyllabus, setGeneratingSyllabus] = useState(false);

  // Form State
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [instructor, setInstructor] = useState('');
  const [credits, setCredits] = useState(3);
  const [description, setDescription] = useState('');
  const [topics, setTopics] = useState<string[]>([]);

  const filteredCourses = courses.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAiGenerate = async () => {
    if (!name.trim()) return;
    setGenerating(true);
    try {
      const details = await generateCourseDetails(name);
      if (details) {
        setDescription(details.description);
        setTopics(details.topics);
      }
    } catch (error) {
      console.error("Failed to generate details", error);
    } finally {
      setGenerating(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newCourse: Course = {
      id: Date.now().toString(),
      name,
      code,
      instructor,
      credits,
      description,
      topics
    };
    onAddCourse(newCourse);
    setShowModal(false);
    // Reset
    setName('');
    setCode('');
    setInstructor('');
    setCredits(3);
    setDescription('');
    setTopics([]);
  };

  const handleGenerateSyllabus = async () => {
    if (!selectedCourse) return;
    setGeneratingSyllabus(true);
    try {
      const syllabus = await generateSyllabus(selectedCourse.name, selectedCourse.description);
      if (syllabus && syllabus.length > 0) {
        const updatedCourse = { ...selectedCourse, syllabus };
        onUpdateCourse(updatedCourse);
        setSelectedCourse(updatedCourse);
      }
    } catch (error) {
      console.error("Failed to generate syllabus", error);
    } finally {
      setGeneratingSyllabus(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
           <h2 className="text-2xl font-bold text-slate-800">Course Management</h2>
           <p className="text-slate-500">View and manage academic courses.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
             <div className="relative flex-1 sm:flex-none">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search courses..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full sm:w-64 pl-10 pr-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none shadow-sm"
                />
             </div>
             <button
                onClick={() => setShowModal(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center justify-center space-x-2 shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Create Course</span>
              </button>
        </div>
      </div>

      {/* Grid View */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCourses.map((course) => (
          <div 
            key={course.id} 
            onClick={() => setSelectedCourse(course)}
            className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col h-full hover:shadow-lg hover:border-blue-200 transition-all cursor-pointer group"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                <Book className="w-6 h-6" />
              </div>
              <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded text-xs font-mono font-medium">
                {course.code}
              </span>
            </div>
            
            <h3 className="text-lg font-bold text-slate-800 mb-2 group-hover:text-blue-600 transition-colors">{course.name}</h3>
            
            <div className="space-y-3 mb-4 flex-1">
              <div className="flex items-center text-sm text-slate-600">
                <User className="w-4 h-4 mr-2 text-slate-400" />
                {course.instructor}
              </div>
              <div className="flex items-center text-sm text-slate-600">
                <GraduationCap className="w-4 h-4 mr-2 text-slate-400" />
                {course.credits} Credits
              </div>
              {course.description && (
                <p className="text-sm text-slate-500 line-clamp-3 mt-2">{course.description}</p>
              )}
            </div>

            <div className="border-t border-slate-100 pt-4 mt-auto">
               <div className="flex justify-between items-center text-sm text-slate-500">
                 <span>{course.syllabus ? `${course.syllabus.length} Weeks Plan` : 'No syllabus'}</span>
                 <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
               </div>
            </div>
          </div>
        ))}
        {filteredCourses.length === 0 && (
           <div className="col-span-full py-12 text-center text-slate-400 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50">
             <Book className="w-12 h-12 mx-auto mb-3 opacity-20" />
             <p>No courses found.</p>
           </div>
        )}
      </div>

      {/* Create Course Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center p-6 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-800">Create New Course</h3>
              <button onClick={() => setShowModal(false)}><X className="w-5 h-5 text-slate-400 hover:text-slate-600" /></button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div className="col-span-full">
                    <label className="block text-sm font-medium text-slate-700 mb-1">Course Name</label>
                    <div className="flex gap-2">
                       <input 
                          required 
                          type="text" 
                          value={name} 
                          onChange={e => setName(e.target.value)} 
                          className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                          placeholder="e.g. Introduction to Computer Science" 
                       />
                       <button
                          type="button"
                          onClick={handleAiGenerate}
                          disabled={generating || !name}
                          className="px-4 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors font-medium flex items-center space-x-2 disabled:opacity-50"
                          title="Generate description using AI"
                       >
                          {generating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                          <span className="hidden sm:inline">AI Assist</span>
                       </button>
                    </div>
                 </div>

                 <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Course Code</label>
                    <input 
                       required 
                       type="text" 
                       value={code} 
                       onChange={e => setCode(e.target.value)} 
                       className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                       placeholder="e.g. CS101" 
                    />
                 </div>
                 
                 <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Credits</label>
                    <select 
                       value={credits} 
                       onChange={e => setCredits(Number(e.target.value))}
                       className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                    >
                       {[1, 2, 3, 4, 5, 6].map(n => <option key={n} value={n}>{n}</option>)}
                    </select>
                 </div>

                 <div className="col-span-full">
                    <label className="block text-sm font-medium text-slate-700 mb-1">Instructor</label>
                    <input 
                       required 
                       type="text" 
                       value={instructor} 
                       onChange={e => setInstructor(e.target.value)} 
                       className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                       placeholder="e.g. Dr. Jane Smith" 
                    />
                 </div>

                 <div className="col-span-full">
                    <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                    <textarea 
                       required 
                       rows={4}
                       value={description} 
                       onChange={e => setDescription(e.target.value)} 
                       className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none" 
                       placeholder="Course description..." 
                    />
                 </div>

                 {topics.length > 0 && (
                    <div className="col-span-full bg-slate-50 p-4 rounded-lg border border-slate-100">
                       <label className="block text-xs font-semibold text-slate-500 mb-2 uppercase">Suggested Syllabus Topics</label>
                       <ul className="list-disc list-inside text-sm text-slate-700 space-y-1">
                          {topics.map((t, i) => <li key={i}>{t}</li>)}
                       </ul>
                    </div>
                 )}
              </div>

              <div className="flex gap-3 justify-end pt-2">
                 <button 
                    type="button" 
                    onClick={() => setShowModal(false)}
                    className="px-5 py-2.5 text-slate-600 font-medium hover:bg-slate-100 rounded-lg transition-colors"
                 >
                    Cancel
                 </button>
                 <button 
                    type="submit" 
                    className="px-5 py-2.5 bg-blue-600 text-white font-medium hover:bg-blue-700 rounded-lg transition-colors shadow-lg shadow-blue-200"
                 >
                    Create Course
                 </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Course Details & Syllabus Modal */}
      {selectedCourse && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
           <div className="bg-white rounded-2xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in duration-200">
              <div className="flex justify-between items-start p-6 border-b border-slate-100 sticky top-0 bg-white z-10">
                 <div>
                    <h2 className="text-2xl font-bold text-slate-800">{selectedCourse.name}</h2>
                    <div className="flex items-center space-x-3 text-slate-500 mt-1">
                       <span className="font-mono bg-slate-100 px-2 py-0.5 rounded text-xs">{selectedCourse.code}</span>
                       <span className="text-sm">• {selectedCourse.credits} Credits</span>
                       <span className="text-sm">• {selectedCourse.instructor}</span>
                    </div>
                 </div>
                 <button onClick={() => setSelectedCourse(null)}><X className="w-6 h-6 text-slate-400 hover:text-slate-600" /></button>
              </div>

              <div className="p-6 space-y-8">
                 <div className="prose prose-slate max-w-none">
                    <h3 className="text-lg font-semibold text-slate-800">About this course</h3>
                    <p className="text-slate-600 leading-relaxed">{selectedCourse.description}</p>
                 </div>

                 <div>
                    <div className="flex justify-between items-center mb-4">
                       <h3 className="text-lg font-semibold text-slate-800 flex items-center space-x-2">
                          <Calendar className="w-5 h-5 text-blue-600" />
                          <span>Detailed Syllabus</span>
                       </h3>
                       {!selectedCourse.syllabus && (
                         <button
                           onClick={handleGenerateSyllabus}
                           disabled={generatingSyllabus}
                           className="px-4 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors font-medium flex items-center space-x-2 disabled:opacity-50"
                         >
                            {generatingSyllabus ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                            <span>Generate with AI</span>
                         </button>
                       )}
                    </div>

                    {selectedCourse.syllabus ? (
                       <div className="space-y-4">
                          {selectedCourse.syllabus.map((module) => (
                             <div key={module.week} className="border border-slate-200 rounded-xl p-4 hover:border-blue-300 transition-colors bg-white">
                                <div className="flex flex-col md:flex-row gap-4">
                                   <div className="flex-shrink-0">
                                      <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-lg flex flex-col items-center justify-center border border-blue-100">
                                         <span className="text-xs font-semibold uppercase text-blue-400">Week</span>
                                         <span className="text-2xl font-bold">{module.week}</span>
                                      </div>
                                   </div>
                                   <div>
                                      <h4 className="text-lg font-bold text-slate-800">{module.title}</h4>
                                      <p className="text-slate-600 text-sm mt-1 leading-relaxed">{module.description}</p>
                                   </div>
                                </div>
                             </div>
                          ))}
                       </div>
                    ) : (
                       <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-xl p-10 text-center">
                          <Book className="w-12 h-12 mx-auto text-slate-300 mb-3" />
                          <h4 className="text-slate-900 font-medium">No syllabus created yet</h4>
                          <p className="text-slate-500 text-sm mt-1 max-w-sm mx-auto">
                             Use the AI generator to create a detailed weekly breakdown based on the course description.
                          </p>
                          <button
                           onClick={handleGenerateSyllabus}
                           disabled={generatingSyllabus}
                           className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium inline-flex items-center space-x-2 disabled:opacity-50"
                         >
                            {generatingSyllabus ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                            <span>Generate Syllabus Now</span>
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

export default Courses;
