import React, { useState } from 'react';
import { TimetableEntry } from '../types';
import { generateTimetable } from '../services/geminiService';
import { Calendar, Clock, MapPin, Plus, Sparkles, Loader2, X, Trash2, Search } from 'lucide-react';

interface TimetableProps {
  entries: TimetableEntry[];
  onAddEntry: (entry: TimetableEntry) => void;
  onSetEntries: (entries: TimetableEntry[]) => void;
  onRemoveEntry: (id: string) => void;
}

const Timetable: React.FC<TimetableProps> = ({ entries, onAddEntry, onSetEntries, onRemoveEntry }) => {
  const [showModal, setShowModal] = useState(false);
  const [showAIModal, setShowAIModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Manual Form State
  const [day, setDay] = useState<TimetableEntry['day']>('Monday');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [subject, setSubject] = useState('');
  const [room, setRoom] = useState('');

  // AI Form State
  const [aiSubjects, setAiSubjects] = useState('');

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] as const;

  // Derive unique subjects for autocomplete
  const uniqueSubjects = Array.from(new Set(entries.map(e => e.subject))).sort();

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newEntry: TimetableEntry = {
      id: Date.now().toString(),
      day,
      startTime,
      endTime,
      subject,
      room
    };
    onAddEntry(newEntry);
    setShowModal(false);
    // Reset form
    setSubject('');
    setRoom('');
    setStartTime('09:00');
    setEndTime('10:00');
  };

  const handleAIGenerate = async () => {
    if (!aiSubjects.trim()) return;
    setLoading(true);
    try {
      const subjectList = aiSubjects.split(',').map(s => s.trim()).filter(s => s);
      const generated = await generateTimetable(subjectList);
      onSetEntries(generated);
      setShowAIModal(false);
      setAiSubjects('');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getEntriesForDay = (d: string) => {
    return entries
      .filter(e => e.day === d)
      .filter(e => 
        e.subject.toLowerCase().includes(searchTerm.toLowerCase()) || 
        e.room.toLowerCase().includes(searchTerm.toLowerCase())
      )
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4">
        <div>
           <h2 className="text-2xl font-bold text-slate-800">Class Timetable</h2>
           <p className="text-slate-500">Manage weekly schedules and room allocations.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3 w-full xl:w-auto">
             <div className="relative flex-1 sm:flex-none">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search subjects or rooms..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full sm:w-64 pl-10 pr-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none shadow-sm"
                />
             </div>
             
             <div className="flex space-x-2 shrink-0">
               <button
                onClick={() => setShowAIModal(true)}
                className="px-4 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors font-medium flex items-center space-x-2"
              >
                <Sparkles className="w-4 h-4" />
                <span className="hidden sm:inline">Auto-Schedule</span>
                <span className="sm:hidden">AI</span>
              </button>
              <button
                onClick={() => setShowModal(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Add Class</span>
                <span className="sm:hidden">Add</span>
              </button>
             </div>
        </div>
      </div>

      {/* Grid View */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {days.map((d) => (
          <div key={d} className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col h-full min-h-[400px]">
            <div className="p-3 border-b border-slate-100 bg-slate-50 rounded-t-xl text-center">
              <span className="font-semibold text-slate-700">{d}</span>
            </div>
            <div className="p-2 space-y-2 flex-1">
              {getEntriesForDay(d).map((entry) => (
                <div key={entry.id} className="group relative bg-white border border-l-4 border-slate-200 hover:border-l-blue-500 rounded-md p-3 shadow-sm transition-all hover:shadow-md animate-in fade-in zoom-in duration-200">
                   <div className="flex justify-between items-start">
                     <h4 className="font-semibold text-slate-800 text-sm line-clamp-2">{entry.subject}</h4>
                     <button 
                        onClick={() => onRemoveEntry(entry.id)} 
                        className="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-0.5"
                        aria-label="Remove class"
                     >
                        <Trash2 className="w-3.5 h-3.5" />
                     </button>
                   </div>
                   <div className="mt-2 space-y-1">
                      <div className="flex items-center text-xs text-slate-500">
                         <Clock className="w-3 h-3 mr-1.5 shrink-0" />
                         {entry.startTime} - {entry.endTime}
                      </div>
                      <div className="flex items-center text-xs text-slate-500">
                         <MapPin className="w-3 h-3 mr-1.5 shrink-0" />
                         {entry.room}
                      </div>
                   </div>
                </div>
              ))}
              {getEntriesForDay(d).length === 0 && (
                <div className="h-24 flex items-center justify-center text-slate-300 text-xs italic">
                  {searchTerm ? 'No matches' : 'No classes'}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Manual Entry Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center p-6 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-800">Add Class Entry</h3>
              <button onClick={() => setShowModal(false)}><X className="w-5 h-5 text-slate-400 hover:text-slate-600" /></button>
            </div>
            <form onSubmit={handleManualSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Subject</label>
                <input 
                  required 
                  type="text" 
                  value={subject} 
                  onChange={e => setSubject(e.target.value)} 
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                  placeholder="e.g. Mathematics" 
                  list="subject-suggestions"
                />
                <datalist id="subject-suggestions">
                  {uniqueSubjects.map(s => <option key={s} value={s} />)}
                </datalist>
              </div>
              <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Day</label>
                    <select value={day} onChange={e => setDay(e.target.value as any)} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white">
                      {days.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                 </div>
                 <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Room</label>
                    <input required type="text" value={room} onChange={e => setRoom(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="e.g. 101" />
                 </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Start Time</label>
                    <input required type="time" value={startTime} onChange={e => setStartTime(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                 </div>
                 <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">End Time</label>
                    <input required type="time" value={endTime} onChange={e => setEndTime(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                 </div>
              </div>
              <button type="submit" className="w-full py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors mt-2">
                Add to Timetable
              </button>
            </form>
          </div>
        </div>
      )}

      {/* AI Generate Modal */}
      {showAIModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center p-6 border-b border-slate-100 bg-purple-50 rounded-t-xl">
              <div className="flex items-center space-x-2 text-purple-800">
                 <Sparkles className="w-5 h-5" />
                 <h3 className="text-lg font-bold">AI Auto-Scheduler</h3>
              </div>
              <button onClick={() => setShowAIModal(false)}><X className="w-5 h-5 text-purple-400 hover:text-purple-600" /></button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-slate-600">Enter a list of subjects separated by commas. Gemini will generate a balanced weekly timetable for you.</p>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Subjects</label>
                <textarea 
                  rows={4}
                  value={aiSubjects} 
                  onChange={e => setAiSubjects(e.target.value)} 
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none resize-none" 
                  placeholder="Math, Science, History, Art, PE, Computer Science, English Literature..." 
                />
              </div>
              <button 
                onClick={handleAIGenerate}
                disabled={loading || !aiSubjects}
                className="w-full py-2.5 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition-colors mt-2 flex justify-center items-center disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Generate Schedule"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Timetable;
