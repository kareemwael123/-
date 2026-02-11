import React, { useState } from 'react';
import { curriculum, getIconComponent } from './data/curriculum';
import { Stage, Grade, Subject } from './types';
import ChatComponent from './components/ChatComponent';
import { GraduationCap, ArrowRight, Library, Sparkles, BookOpen } from 'lucide-react';

function App() {
  const [selectedStage, setSelectedStage] = useState<Stage | null>(null);
  const [selectedGrade, setSelectedGrade] = useState<Grade | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);

  // --- Reset Handlers ---
  const handleReset = () => {
    setSelectedStage(null);
    setSelectedGrade(null);
    setSelectedSubject(null);
  };

  const handleBackToGrades = () => {
    setSelectedGrade(null);
    setSelectedSubject(null);
  };

  const handleBackToSubjects = () => {
    setSelectedSubject(null);
  };

  // --- Views ---

  // 1. Stage Selection View
  if (!selectedStage) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <header className="bg-white shadow-sm border-b border-gray-100 py-6 sticky top-0 z-10">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-3xl font-bold text-gray-800 flex items-center justify-center gap-3">
              <GraduationCap className="text-primary-600" size={32} />
              مدرستي الذكية
            </h1>
            <p className="text-gray-500 mt-2 text-sm md:text-base">
              منصة التعليم المصري المدعومة بالذكاء الاصطناعي
            </p>
          </div>
        </header>

        <main className="flex-1 container mx-auto px-4 py-10 flex flex-col items-center justify-center">
          <div className="text-center mb-10">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">اختر المرحلة الدراسية</h2>
            <p className="text-gray-500">ابدأ رحلة التفوق باختيار مرحلتك</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl">
            {curriculum.map((stage) => {
              const Icon = stage.icon;
              return (
                <button
                  key={stage.id}
                  onClick={() => setSelectedStage(stage)}
                  className="group relative bg-white p-8 rounded-3xl shadow-sm hover:shadow-xl border border-gray-100 transition-all duration-300 transform hover:-translate-y-1 text-right overflow-hidden"
                >
                  <div className={`absolute top-0 left-0 w-2 h-full ${stage.color} opacity-80`} />
                  <div className="mb-4 inline-flex p-4 rounded-2xl bg-gray-50 group-hover:bg-primary-50 text-gray-600 group-hover:text-primary-600 transition-colors">
                    <Icon size={32} />
                  </div>
                  <h3 className="text-xl font-bold text-gray-800 mb-2 group-hover:text-primary-700 transition-colors">
                    {stage.name}
                  </h3>
                  <p className="text-gray-500 text-sm leading-relaxed">
                    {stage.description}
                  </p>
                  <div className="mt-6 flex items-center text-primary-600 text-sm font-semibold opacity-0 group-hover:opacity-100 transition-opacity translate-x-4 group-hover:translate-x-0">
                    <span>دخول المرحلة</span>
                    <ArrowRight size={16} className="mr-2 rotate-180" />
                  </div>
                </button>
              );
            })}
          </div>
        </main>
      </div>
    );
  }

  // 2. Grade Selection View
  if (!selectedGrade) {
    return (
      <div className="min-h-screen bg-slate-50">
        <header className="bg-white shadow-sm border-b border-gray-100 p-4 sticky top-0 z-10">
          <div className="container mx-auto max-w-5xl flex items-center justify-between">
            <button 
              onClick={handleReset} 
              className="flex items-center gap-2 text-gray-600 hover:text-primary-600 transition-colors font-medium"
            >
              <ArrowRight size={20} />
              <span>تغيير المرحلة</span>
            </button>
            <h1 className="text-xl font-bold text-gray-800">{selectedStage.name}</h1>
            <div className="w-8"></div> {/* Spacer for centering */}
          </div>
        </header>

        <main className="container mx-auto px-4 py-8 max-w-5xl">
           <div className="mb-8 text-center">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">في أي صف أنت؟</h2>
            <div className={`h-1 w-16 mx-auto rounded-full ${selectedStage.color}`}></div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {selectedStage.grades.map((grade) => (
              <button
                key={grade.id}
                onClick={() => setSelectedGrade(grade)}
                className="bg-white p-6 rounded-2xl border border-gray-100 hover:border-primary-300 hover:shadow-lg transition-all text-center group"
              >
                <div className="w-12 h-12 mx-auto bg-gray-50 rounded-full flex items-center justify-center mb-4 group-hover:bg-primary-50 group-hover:text-primary-600 transition-colors">
                    <span className="font-bold text-lg">{grade.name.match(/\d/)?.[0] || '?'}</span>
                </div>
                <h3 className="font-bold text-gray-800">{grade.name}</h3>
                <p className="text-xs text-gray-400 mt-2">{grade.subjects.length} مادة دراسية</p>
              </button>
            ))}
          </div>
        </main>
      </div>
    );
  }

  // 3. Subject Selection View
  if (!selectedSubject) {
    return (
      <div className="min-h-screen bg-slate-50">
        <header className="bg-white shadow-sm border-b border-gray-100 p-4 sticky top-0 z-10">
          <div className="container mx-auto max-w-5xl flex items-center justify-between">
            <button 
              onClick={handleBackToGrades} 
              className="flex items-center gap-2 text-gray-600 hover:text-primary-600 transition-colors font-medium"
            >
              <ArrowRight size={20} />
              <span>رجوع للصفوف</span>
            </button>
            <div className="text-center">
              <h1 className="text-lg font-bold text-gray-800">{selectedGrade.name}</h1>
              <span className="text-xs text-gray-500">{selectedStage.name}</span>
            </div>
            <div className="w-8"></div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-8 max-w-5xl">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">اختر المادة للمذاكرة</h2>
            <p className="text-gray-500">اختر المادة وسيقوم المساعد الذكي بمساعدتك فيها</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {selectedGrade.subjects.map((subject) => {
               const IconComp = getIconComponent(subject.icon);
               return (
                <button
                  key={subject.id}
                  onClick={() => setSelectedSubject(subject)}
                  className="bg-white p-6 rounded-2xl border border-gray-100 hover:border-primary-400 hover:shadow-lg hover:-translate-y-1 transition-all flex flex-col items-center justify-center text-center h-40 group"
                >
                  <div className={`mb-3 p-3 rounded-full bg-slate-50 text-slate-500 group-hover:bg-primary-50 group-hover:text-primary-600 transition-colors`}>
                    <IconComp size={28} />
                  </div>
                  <h3 className="font-bold text-gray-700 group-hover:text-primary-700">{subject.name}</h3>
                  <div className="mt-2 flex items-center gap-1 text-[10px] text-gray-400">
                    <Sparkles size={10} />
                    <span>مساعد ذكي</span>
                  </div>
                </button>
               );
            })}
          </div>
        </main>
      </div>
    );
  }

  // 4. Chat Interface View
  return (
    <div className="min-h-screen bg-slate-100 p-2 md:p-6 flex items-center justify-center">
      <div className="w-full max-w-4xl">
        <ChatComponent 
            gradeName={selectedGrade.name} 
            subjectName={selectedSubject.name} 
            onBack={handleBackToSubjects}
        />
      </div>
    </div>
  );
}

export default App;