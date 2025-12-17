import React, { useState } from 'react';
import { Exam, Student, ExamHall, SeatAllocation } from '../types';
import { Map, Ticket, LayoutGrid, Plus, Trash2, Users, Printer, Search, ArrowRight, Building } from 'lucide-react';

interface ExamLogisticsProps {
  exams: Exam[];
  students: Student[];
  halls: ExamHall[];
  allocations: SeatAllocation[];
  onAddHall: (hall: ExamHall) => void;
  onRemoveHall: (id: string) => void;
  onUpdateAllocations: (newAllocations: SeatAllocation[]) => void;
}

const ExamLogistics: React.FC<ExamLogisticsProps> = ({ 
  exams, students, halls, allocations, onAddHall, onRemoveHall, onUpdateAllocations 
}) => {
  const [activeTab, setActiveTab] = useState<'halls' | 'allocation' | 'admit-cards'>('halls');
  const [selectedExamId, setSelectedExamId] = useState<string>('');
  
  // Hall Form State
  const [newHallName, setNewHallName] = useState('');
  const [newHallCapacity, setNewHallCapacity] = useState(30);

  // Admit Card Modal
  const [selectedStudentForTicket, setSelectedStudentForTicket] = useState<string | null>(null);

  const activeStudents = students.filter(s => s.status === 'Active');
  const scheduledExams = exams.filter(e => e.status === 'Scheduled');

  // --- Hall Management ---
  const handleAddHall = () => {
    if (!newHallName) return;
    onAddHall({
      id: Date.now().toString(),
      name: newHallName,
      capacity: newHallCapacity
    });
    setNewHallName('');
    setNewHallCapacity(30);
  };

  // --- Allocation Logic ---
  const handleAutoAllocate = () => {
    if (!selectedExamId) return;
    if (halls.length === 0) return;

    // Clear existing allocations for this exam
    const otherAllocations = allocations.filter(a => a.examId !== selectedExamId);
    
    const newAllocations: SeatAllocation[] = [];
    let currentHallIndex = 0;
    let currentSeatCount = 0;

    activeStudents.forEach((student, index) => {
      // If run out of halls
      if (currentHallIndex >= halls.length) return; 

      let hall = halls[currentHallIndex];

      // If hall is full, move to next
      if (currentSeatCount >= hall.capacity) {
        currentHallIndex++;
        currentSeatCount = 0;
        if (currentHallIndex >= halls.length) return; // No more halls
        hall = halls[currentHallIndex];
      }

      currentSeatCount++;
      newAllocations.push({
        id: `alloc-${Date.now()}-${index}`,
        examId: selectedExamId,
        studentId: student.id,
        hallId: hall.id,
        seatNumber: `${hall.name.charAt(0).toUpperCase()}-${String(currentSeatCount).padStart(3, '0')}`
      });
    });

    onUpdateAllocations([...otherAllocations, ...newAllocations]);
  };

  const currentExamAllocations = allocations.filter(a => a.examId === selectedExamId);

  // --- Admit Card Render ---
  const renderAdmitCard = () => {
    if (!selectedStudentForTicket || !selectedExamId) return null;
    
    const student = students.find(s => s.id === selectedStudentForTicket);
    const exam = exams.find(e => e.id === selectedExamId);
    const allocation = allocations.find(a => a.studentId === selectedStudentForTicket && a.examId === selectedExamId);
    const hall = halls.find(h => h.id === allocation?.hallId);

    if (!student || !exam) return null;

    return (
      <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-2xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in duration-200 print:shadow-none">
          {/* Header */}
          <div className="bg-slate-900 text-white p-6 flex justify-between items-center border-b-4 border-blue-500">
             <div>
               <div className="flex items-center space-x-2">
                 <div className="w-8 h-8 bg-blue-500 rounded text-center leading-8 font-bold">E</div>
                 <h2 className="text-xl font-bold uppercase tracking-wider">EduCore University</h2>
               </div>
               <p className="text-xs text-slate-400 mt-1 uppercase tracking-widest">Official Admit Card</p>
             </div>
             <Ticket className="w-10 h-10 text-slate-700" />
          </div>

          <div className="p-8 space-y-6">
            <div className="flex justify-between items-start">
               <div>
                 <p className="text-xs text-slate-500 uppercase font-semibold">Candidate Name</p>
                 <h3 className="text-xl font-bold text-slate-900">{student.name}</h3>
                 <p className="text-sm text-slate-600">{student.email}</p>
               </div>
               <div className="w-24 h-24 bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-300">
                 <Users className="w-10 h-10" />
               </div>
            </div>

            <div className="grid grid-cols-2 gap-6 bg-slate-50 p-4 rounded-lg border border-slate-100">
               <div>
                  <p className="text-xs text-slate-500 uppercase font-semibold">Exam Subject</p>
                  <p className="font-semibold text-slate-900">{exam.subject}</p>
                  <p className="text-xs text-slate-600">{exam.topic}</p>
               </div>
               <div>
                  <p className="text-xs text-slate-500 uppercase font-semibold">Date & Time</p>
                  <p className="font-semibold text-slate-900">{exam.date.split(' ')[0]}</p>
                  <p className="text-xs text-slate-600">{exam.date.split(' ')[1] || 'TBD'}</p>
               </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
               <div className="p-4 border-2 border-dashed border-slate-300 rounded-lg text-center">
                  <p className="text-xs text-slate-500 uppercase font-semibold">Exam Hall</p>
                  {allocation ? (
                     <p className="text-lg font-bold text-blue-700">{hall?.name || 'Unknown'}</p>
                  ) : (
                     <p className="text-red-500 font-bold text-sm">Not Allocated</p>
                  )}
               </div>
               <div className="p-4 border-2 border-dashed border-slate-300 rounded-lg text-center">
                  <p className="text-xs text-slate-500 uppercase font-semibold">Seat Number</p>
                   {allocation ? (
                     <p className="text-2xl font-bold text-blue-700">{allocation.seatNumber}</p>
                  ) : (
                     <p className="text-red-500 font-bold text-sm">N/A</p>
                  )}
               </div>
            </div>

            <div className="text-xs text-slate-400 text-center pt-4 border-t border-slate-100">
              <p>Please bring this admit card and a valid ID proof to the examination hall.</p>
              <p>Reporting time is 30 minutes prior to the exam start time.</p>
            </div>
          </div>

          <div className="bg-slate-50 p-4 flex justify-between items-center border-t border-slate-200">
             <button 
               onClick={() => setSelectedStudentForTicket(null)}
               className="text-slate-600 text-sm hover:text-slate-900"
             >
               Close
             </button>
             <button 
               onClick={() => window.print()}
               className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 flex items-center space-x-2"
             >
               <Printer className="w-4 h-4" />
               <span>Print Card</span>
             </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
           <h2 className="text-2xl font-bold text-slate-800">Exam Logistics</h2>
           <p className="text-slate-500">Hall planning, seat allocation, and admit cards.</p>
        </div>
        
        <div className="bg-white p-1 rounded-lg border border-slate-200 flex shadow-sm">
           <button 
             onClick={() => setActiveTab('halls')}
             className={`px-4 py-2 text-sm font-medium rounded-md transition-colors flex items-center space-x-2 ${activeTab === 'halls' ? 'bg-slate-800 text-white shadow' : 'text-slate-600 hover:text-slate-900'}`}
           >
             <Building className="w-4 h-4" />
             <span className="hidden sm:inline">Halls</span>
           </button>
           <button 
             onClick={() => setActiveTab('allocation')}
             className={`px-4 py-2 text-sm font-medium rounded-md transition-colors flex items-center space-x-2 ${activeTab === 'allocation' ? 'bg-slate-800 text-white shadow' : 'text-slate-600 hover:text-slate-900'}`}
           >
             <LayoutGrid className="w-4 h-4" />
             <span className="hidden sm:inline">Allocation</span>
           </button>
           <button 
             onClick={() => setActiveTab('admit-cards')}
             className={`px-4 py-2 text-sm font-medium rounded-md transition-colors flex items-center space-x-2 ${activeTab === 'admit-cards' ? 'bg-slate-800 text-white shadow' : 'text-slate-600 hover:text-slate-900'}`}
           >
             <Ticket className="w-4 h-4" />
             <span className="hidden sm:inline">Admit Cards</span>
           </button>
        </div>
      </div>

      {/* Tab: Halls */}
      {activeTab === 'halls' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
           <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-fit">
              <h3 className="font-bold text-slate-800 mb-4 flex items-center space-x-2">
                 <Plus className="w-5 h-5 text-blue-600" />
                 <span>Add Exam Hall</span>
              </h3>
              <div className="space-y-4">
                 <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Hall Name/Number</label>
                    <input 
                      type="text" 
                      value={newHallName}
                      onChange={e => setNewHallName(e.target.value)}
                      placeholder="e.g. Room 101, Main Hall"
                      className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                 </div>
                 <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Capacity (Seats)</label>
                    <input 
                      type="number" 
                      value={newHallCapacity}
                      onChange={e => setNewHallCapacity(Number(e.target.value))}
                      className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                 </div>
                 <button 
                   onClick={handleAddHall}
                   disabled={!newHallName}
                   className="w-full py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
                 >
                   Add Hall
                 </button>
              </div>
           </div>

           <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {halls.map(hall => (
                <div key={hall.id} className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 flex justify-between items-center group">
                   <div>
                      <div className="flex items-center space-x-2">
                         <Building className="w-5 h-5 text-slate-400" />
                         <h4 className="font-bold text-slate-800">{hall.name}</h4>
                      </div>
                      <p className="text-sm text-slate-500 mt-1">Capacity: <span className="font-medium text-slate-900">{hall.capacity} students</span></p>
                   </div>
                   <button 
                     onClick={() => onRemoveHall(hall.id)}
                     className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                   >
                     <Trash2 className="w-5 h-5" />
                   </button>
                </div>
              ))}
              {halls.length === 0 && (
                <div className="col-span-full py-12 text-center text-slate-400 border-2 border-dashed border-slate-200 rounded-xl">
                   <Building className="w-12 h-12 mx-auto mb-3 opacity-20" />
                   <p>No exam halls configured yet.</p>
                </div>
              )}
           </div>
        </div>
      )}

      {/* Tab: Allocation */}
      {activeTab === 'allocation' && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
           <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col sm:flex-row gap-4 items-end">
              <div className="flex-1 w-full">
                 <label className="block text-sm font-medium text-slate-700 mb-1">Select Exam to Allocate</label>
                 <select 
                   value={selectedExamId} 
                   onChange={(e) => setSelectedExamId(e.target.value)}
                   className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                 >
                   <option value="">-- Choose Exam --</option>
                   {scheduledExams.map(e => <option key={e.id} value={e.id}>{e.subject} - {e.topic} ({e.date})</option>)}
                 </select>
              </div>
              <button 
                onClick={handleAutoAllocate}
                disabled={!selectedExamId || halls.length === 0}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center space-x-2"
              >
                <LayoutGrid className="w-4 h-4" />
                <span>Auto Allocate Seats</span>
              </button>
           </div>

           {selectedExamId && (
             <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
                   <h3 className="font-bold text-slate-800">Seat Allocation List</h3>
                   <span className="text-sm text-slate-500">{currentExamAllocations.length} / {activeStudents.length} Students Allocated</span>
                </div>
                {currentExamAllocations.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-white text-slate-500 font-medium border-b border-slate-100">
                        <tr>
                          <th className="px-6 py-3">Student</th>
                          <th className="px-6 py-3">Exam Hall</th>
                          <th className="px-6 py-3">Seat Number</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {currentExamAllocations.map(alloc => {
                          const student = students.find(s => s.id === alloc.studentId);
                          const hall = halls.find(h => h.id === alloc.hallId);
                          return (
                            <tr key={alloc.id} className="hover:bg-slate-50">
                              <td className="px-6 py-3 font-medium text-slate-900">{student?.name}</td>
                              <td className="px-6 py-3">{hall?.name}</td>
                              <td className="px-6 py-3 font-mono text-blue-600 font-semibold">{alloc.seatNumber}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="p-12 text-center text-slate-400">
                    <LayoutGrid className="w-12 h-12 mx-auto mb-3 opacity-20" />
                    <p>No seats allocated for this exam yet. Click "Auto Allocate".</p>
                  </div>
                )}
             </div>
           )}
        </div>
      )}

      {/* Tab: Admit Cards */}
      {activeTab === 'admit-cards' && (
         <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
             <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                 <label className="block text-sm font-medium text-slate-700 mb-1">Select Exam for Hall Tickets</label>
                 <select 
                   value={selectedExamId} 
                   onChange={(e) => setSelectedExamId(e.target.value)}
                   className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                 >
                   <option value="">-- Choose Exam --</option>
                   {scheduledExams.map(e => <option key={e.id} value={e.id}>{e.subject} - {e.topic} ({e.date})</option>)}
                 </select>
            </div>

            {selectedExamId && (
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {currentExamAllocations.map(alloc => {
                    const student = students.find(s => s.id === alloc.studentId);
                    if (!student) return null;
                    return (
                      <div key={alloc.id} className="bg-white border border-slate-200 rounded-xl p-4 flex justify-between items-center hover:shadow-md transition-shadow">
                         <div>
                            <p className="font-bold text-slate-800">{student.name}</p>
                            <p className="text-xs text-slate-500">{student.grade}</p>
                            <p className="text-xs text-blue-600 mt-1 font-medium">Seat: {alloc.seatNumber}</p>
                         </div>
                         <button 
                           onClick={() => setSelectedStudentForTicket(student.id)}
                           className="bg-slate-100 hover:bg-slate-200 text-slate-600 p-2 rounded-lg transition-colors"
                         >
                            <ArrowRight className="w-5 h-5" />
                         </button>
                      </div>
                    );
                  })}
                  {currentExamAllocations.length === 0 && (
                     <div className="col-span-full py-12 text-center text-slate-400">
                        <p>No allocations found. Please allocate seats first.</p>
                     </div>
                  )}
               </div>
            )}
         </div>
      )}

      {renderAdmitCard()}
    </div>
  );
};

export default ExamLogistics;