import { Stage } from '../types';
import { BookOpen, GraduationCap, School, Calculator, FlaskConical, Languages, Globe, Book, PenTool, Scale, Microscope, Atom, Clock, Monitor, Cpu, Palette } from 'lucide-react';

const commonSubjectsPrimary = [
  { id: 'arabic', name: 'اللغة العربية', icon: 'Book' },
  { id: 'english', name: 'اللغة الإنجليزية (Connect)', icon: 'Languages' },
  { id: 'religion', name: 'التربية الدينية', icon: 'Scale' },
  { id: 'math_ar', name: 'الرياضيات', icon: 'Calculator' },
  { id: 'math_en', name: 'Mathematics (Math)', icon: 'Calculator' },
];

const primaryUpperSubjects = [
  ...commonSubjectsPrimary,
  { id: 'science_ar', name: 'العلوم', icon: 'FlaskConical' },
  { id: 'science_en', name: 'Science', icon: 'FlaskConical' },
  { id: 'social', name: 'الدراسات الاجتماعية', icon: 'Globe' },
  { id: 'ict_ar', name: 'تكنولوجيا المعلومات (ICT)', icon: 'Monitor' },
  { id: 'ict_en', name: 'ICT (English)', icon: 'Monitor' },
];

const prepSubjects = [
  { id: 'arabic', name: 'اللغة العربية', icon: 'Book' },
  { id: 'english', name: 'اللغة الإنجليزية', icon: 'Languages' },
  { id: 'math_ar', name: 'الرياضيات', icon: 'Calculator' },
  { id: 'math_en', name: 'Mathematics (Math)', icon: 'Calculator' },
  { id: 'science_ar', name: 'العلوم', icon: 'FlaskConical' },
  { id: 'science_en', name: 'Science', icon: 'FlaskConical' },
  { id: 'social', name: 'الدراسات الاجتماعية', icon: 'Globe' },
  { id: 'religion', name: 'التربية الدينية', icon: 'Scale' },
  { id: 'art', name: 'التربية الفنية', icon: 'Palette' },
  { id: 'computer', name: 'الحاسب الآلي', icon: 'Monitor' },
];

const secondarySubjects = [
  { id: 'arabic', name: 'اللغة العربية', icon: 'Book' },
  { id: 'english', name: 'اللغة الإنجليزية', icon: 'Languages' },
  { id: 'french', name: 'اللغة الأجنبية الثانية', icon: 'Languages' },
  { id: 'math_pure_ar', name: 'الرياضيات البحتة', icon: 'Calculator' },
  { id: 'math_pure_en', name: 'Pure Mathematics', icon: 'Calculator' },
  { id: 'math_app_ar', name: 'الرياضيات التطبيقية', icon: 'Calculator' },
  { id: 'math_app_en', name: 'Applied Mathematics', icon: 'Calculator' },
  { id: 'physics_ar', name: 'الفيزياء', icon: 'Atom' },
  { id: 'physics_en', name: 'Physics', icon: 'Atom' },
  { id: 'chemistry_ar', name: 'الكيمياء', icon: 'FlaskConical' },
  { id: 'chemistry_en', name: 'Chemistry', icon: 'FlaskConical' },
  { id: 'biology_ar', name: 'الأحياء', icon: 'Microscope' },
  { id: 'biology_en', name: 'Biology', icon: 'Microscope' },
  { id: 'history', name: 'التاريخ', icon: 'Clock' },
  { id: 'geography', name: 'الجغرافيا', icon: 'Globe' },
  { id: 'philosophy', name: 'الفلسفة والمنطق', icon: 'PenTool' },
  { id: 'psychology', name: 'علم النفس والاجتماع', icon: 'BookOpen' },
];

export const curriculum: Stage[] = [
  {
    id: 'primary',
    name: 'المرحلة الابتدائية',
    description: 'التأسيس والبناء (من الصف الأول إلى السادس)',
    color: 'bg-emerald-500',
    icon: School,
    grades: [
      { id: 'p1', name: 'الصف الأول الابتدائي', subjects: commonSubjectsPrimary },
      { id: 'p2', name: 'الصف الثاني الابتدائي', subjects: commonSubjectsPrimary },
      { id: 'p3', name: 'الصف الثالث الابتدائي', subjects: commonSubjectsPrimary },
      { id: 'p4', name: 'الصف الرابع الابتدائي', subjects: primaryUpperSubjects },
      { id: 'p5', name: 'الصف الخامس الابتدائي', subjects: primaryUpperSubjects },
      { id: 'p6', name: 'الصف السادس الابتدائي', subjects: primaryUpperSubjects },
    ]
  },
  {
    id: 'prep',
    name: 'المرحلة الإعدادية',
    description: 'مرحلة التعليم الأساسي المتقدم',
    color: 'bg-blue-500',
    icon: BookOpen,
    grades: [
      { id: 'prep1', name: 'الصف الأول الإعدادي', subjects: prepSubjects },
      { id: 'prep2', name: 'الصف الثاني الإعدادي', subjects: prepSubjects },
      { id: 'prep3', name: 'الصف الثالث الإعدادي', subjects: prepSubjects },
    ]
  },
  {
    id: 'secondary',
    name: 'المرحلة الثانوية',
    description: 'الطريق إلى الجامعة والتخصص',
    color: 'bg-purple-600',
    icon: GraduationCap,
    grades: [
      { id: 'sec1', name: 'الصف الأول الثانوي', subjects: secondarySubjects.filter(s => !s.id.includes('math_app')) }, 
      { id: 'sec2', name: 'الصف الثاني الثانوي', subjects: secondarySubjects },
      { id: 'sec3', name: 'الصف الثالث الثانوي (الشهادة)', subjects: secondarySubjects },
    ]
  }
];

export const getIconComponent = (iconName: string) => {
  const icons: Record<string, any> = {
    Book, GraduationCap, School, Calculator, FlaskConical, Languages, Globe, PenTool, Scale, Microscope, Atom, Clock, BookOpen, Monitor, Cpu, Palette
  };
  return icons[iconName] || Book;
};