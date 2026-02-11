export type StageId = 'primary' | 'prep' | 'secondary';

export interface Subject {
  id: string;
  name: string;
  icon: string;
  description?: string;
}

export interface Grade {
  id: string;
  name: string;
  subjects: Subject[];
}

export interface Stage {
  id: StageId;
  name: string;
  description: string;
  grades: Grade[];
  color: string;
  icon: any; // Using Lucide icons components
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  isError?: boolean;
}