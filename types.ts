export interface NvidiaModel {
  id: string;
  owned_by?: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}
