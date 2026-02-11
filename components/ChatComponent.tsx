import React, { useState, useEffect, useRef } from 'react';
import { Send, ArrowRight, BookOpenCheck, Loader2, Bot, User, AlertTriangle, Paperclip, X, Image as ImageIcon, FileText, MonitorPlay, Sparkles, ClipboardList } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { createChatSession } from '../services/geminiService';
import { ChatMessage } from '../types';
import { GenerateContentResponse } from '@google/genai';

interface ChatComponentProps {
  gradeName: string;
  subjectName: string;
  onBack: () => void;
}

const ChatComponent: React.FC<ChatComponentProps> = ({ gradeName, subjectName, onBack }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  
  const chatSessionRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initialize Chat Session on Mount
  useEffect(() => {
    try {
      chatSessionRef.current = createChatSession(gradeName, subjectName);
      setMessages([{
        id: 'init',
        role: 'model',
        text: `أهلاً بك في الترم الثاني لمادة **${subjectName}**! 🎓\n\nأنا جاهز أساعدك في:\n* 📝 عمل امتحانات ومراجعات\n* 📊 تجهيز عروض تقديمية (PowerPoint)\n* 🧠 شرح أي درس في المنهج\n\nتحب نبدأ بإيه؟`
      }]);
    } catch (err) {
      setError("حدث خطأ في الاتصال بالخدمة. يرجى التأكد من مفتاح API.");
    }
  }, [gradeName, subjectName]);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (!file.type.startsWith('image/') && file.type !== 'application/pdf') {
        setError('يرجى رفع صورة أو ملف PDF فقط');
        return;
      }
      setSelectedFile(file);
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => setFilePreview(e.target?.result as string);
        reader.readAsDataURL(file);
      } else {
        setFilePreview(null);
      }
    }
  };

  const clearFile = () => {
    setSelectedFile(null);
    setFilePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const fileToGenerativePart = async (file: File) => {
    return new Promise<{ inlineData: { data: string; mimeType: string } }>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = (reader.result as string).split(',')[1];
        resolve({
          inlineData: {
            data: base64String,
            mimeType: file.type
          }
        });
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleSend = async (manualText?: string) => {
    const textToSend = manualText || input;
    if ((!textToSend.trim() && !selectedFile) || isLoading || !chatSessionRef.current) return;

    const currentFile = selectedFile;

    if (!manualText) setInput('');
    clearFile();
    setError(null);

    const userMsgId = Date.now().toString();
    const displayMessage: ChatMessage = { 
        id: userMsgId, 
        role: 'user', 
        text: textToSend + (currentFile ? `\n\n*(مرفق: ${currentFile.name})*` : '') 
    };
    setMessages(prev => [...prev, displayMessage]);
    setIsLoading(true);

    try {
      let messagePayload: any = textToSend;
      if (currentFile) {
        const filePart = await fileToGenerativePart(currentFile);
        messagePayload = [filePart, { text: textToSend || "اشرح هذا الملف" }];
      }

      const responseStream = await chatSessionRef.current.sendMessageStream({ message: messagePayload });
      
      const botMsgId = (Date.now() + 1).toString();
      let fullText = '';
      
      setMessages(prev => [...prev, { id: botMsgId, role: 'model', text: '' }]);

      for await (const chunk of responseStream) {
        const c = chunk as GenerateContentResponse;
        const newText = c.text || '';
        fullText += newText;
        setMessages(prev => 
          prev.map(msg => msg.id === botMsgId ? { ...msg, text: fullText } : msg)
        );
      }
    } catch (err) {
      console.error(err);
      setError("حدث خطأ أثناء المعالجة. حاول مرة أخرى.");
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', text: 'عذراً، حدث خطأ تقني. حاول مرة أخرى.', isError: true }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Quick Action Handlers
  const requestExam = () => handleSend("ممكن تعملي امتحان قصير (Quiz) على آخر درس في المنهج؟");
  const requestPPT = () => handleSend("عايز أعمل عرض تقديمي (PowerPoint) عن الدرس ده، ممكن تقولي أكتب إيه في كل شريحة؟");
  const requestSummary = () => handleSend("ممكن تلخص لي أهم النقاط في الدرس ده في شكل نقاط محددة؟");

  return (
    <div className="flex flex-col h-[calc(100vh-100px)] max-h-[800px] bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
      {/* Header */}
      <div className="bg-primary-600 p-4 text-white flex items-center justify-between shadow-md">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-2 hover:bg-primary-700 rounded-full transition-colors" title="رجوع">
            <ArrowRight size={20} />
          </button>
          <div>
            <h2 className="font-bold text-lg flex items-center gap-2">
              <BookOpenCheck size={20} />
              {subjectName}
            </h2>
            <p className="text-primary-100 text-xs">{gradeName} - الترم الثاني</p>
          </div>
        </div>
        <div className="text-xs bg-primary-700 px-3 py-1 rounded-full opacity-80 flex items-center gap-1">
           <Sparkles size={12} /> مساعد ذكي
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-slate-50 scrollbar-thin">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`flex max-w-[90%] md:max-w-[80%] gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm ${msg.role === 'user' ? 'bg-secondary-500 text-white' : 'bg-primary-600 text-white'}`}>
                {msg.role === 'user' ? <User size={18} /> : <Bot size={18} />}
              </div>
              
              <div className={`p-4 rounded-2xl shadow-sm text-sm md:text-base overflow-hidden
                ${msg.role === 'user' 
                  ? 'bg-secondary-500 text-white rounded-tl-none' 
                  : msg.isError 
                    ? 'bg-red-50 text-red-600 border border-red-200 rounded-tr-none'
                    : 'bg-white text-gray-800 border border-gray-100 rounded-tr-none'
                }`}
              >
                {msg.role === 'user' ? (
                   <div className="whitespace-pre-wrap">{msg.text}</div>
                ) : (
                   <div className="markdown-body">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {msg.text}
                      </ReactMarkdown>
                   </div>
                )}
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start w-full animate-pulse">
            <div className="flex gap-3 items-end">
              <div className="w-9 h-9 rounded-full bg-primary-600 text-white flex items-center justify-center">
                 <Bot size={18} />
              </div>
              <div className="bg-white border border-gray-100 p-4 rounded-2xl rounded-tr-none shadow-sm flex items-center gap-3">
                <Loader2 className="animate-spin text-primary-500" size={20} />
                <span className="text-gray-400 text-sm">جاري الكتابة...</span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="bg-white border-t border-gray-100">
        {/* Quick Actions Toolbar */}
        <div className="flex items-center gap-2 p-2 px-4 bg-gray-50 border-b border-gray-100 overflow-x-auto scrollbar-thin">
            <span className="text-xs text-gray-400 font-medium whitespace-nowrap ml-2">أدوات سريعة:</span>
            <button onClick={requestExam} disabled={isLoading} className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-200 text-primary-600 rounded-lg text-xs hover:bg-primary-50 hover:border-primary-200 transition-all whitespace-nowrap">
                <ClipboardList size={14} /> امتحان (Quiz)
            </button>
            <button onClick={requestPPT} disabled={isLoading} className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-200 text-orange-600 rounded-lg text-xs hover:bg-orange-50 hover:border-orange-200 transition-all whitespace-nowrap">
                <MonitorPlay size={14} /> عرض (PPT)
            </button>
            <button onClick={requestSummary} disabled={isLoading} className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-200 text-purple-600 rounded-lg text-xs hover:bg-purple-50 hover:border-purple-200 transition-all whitespace-nowrap">
                <FileText size={14} /> تلخيص
            </button>
        </div>

        <div className="p-4">
            {error && (
                <div className="mb-2 p-2 bg-red-50 text-red-600 text-xs rounded flex items-center gap-2">
                    <AlertTriangle size={14} />
                    {error}
                </div>
            )}
            
            {/* File Preview */}
            {selectedFile && (
                <div className="mb-3 flex items-center gap-3 bg-primary-50 p-2 rounded-lg border border-primary-100 w-fit animate-in fade-in slide-in-from-bottom-2">
                    {filePreview ? (
                        <img src={filePreview} alt="Upload preview" className="h-12 w-12 object-cover rounded border border-white" />
                    ) : (
                        <div className="h-12 w-12 bg-white rounded flex items-center justify-center text-primary-500 border border-primary-100">
                            <ImageIcon size={20} />
                        </div>
                    )}
                    <div className="flex flex-col">
                        <span className="text-xs font-bold text-gray-700 truncate max-w-[150px]">{selectedFile.name}</span>
                        <span className="text-[10px] text-primary-600">جاهز للإرسال</span>
                    </div>
                    <button onClick={clearFile} className="p-1 hover:bg-white rounded-full text-gray-500 hover:text-red-500 transition-colors">
                        <X size={14} />
                    </button>
                </div>
            )}

            <div className="flex items-end gap-2 bg-gray-50 p-2 rounded-2xl border border-gray-200 focus-within:border-primary-500 focus-within:ring-1 focus-within:ring-primary-500 transition-all">
            <input 
                type="file" 
                ref={fileInputRef}
                onChange={handleFileSelect}
                className="hidden" 
                accept="image/*,application/pdf"
            />
            <button 
                onClick={() => fileInputRef.current?.click()}
                className="p-3 mb-[2px] text-gray-400 hover:text-primary-600 hover:bg-white rounded-xl transition-colors"
                title="إرفاق صورة أو ملف"
            >
                <Paperclip size={20} />
            </button>
            
            <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={selectedFile ? "اكتب سؤالك عن الملف..." : "اسأل، اطلب امتحان، أو شرح..."}
                className="flex-1 bg-transparent border-none outline-none resize-none h-14 py-4 px-2 text-sm text-gray-700 placeholder:text-gray-400 leading-relaxed"
                disabled={isLoading}
            />
            <button
                onClick={() => handleSend()}
                disabled={(!input.trim() && !selectedFile) || isLoading}
                className={`p-3 mb-[2px] rounded-xl transition-all ${
                (input.trim() || selectedFile) && !isLoading
                    ? 'bg-primary-600 text-white hover:bg-primary-700 shadow-lg shadow-primary-200' 
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
            >
                {isLoading ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} className={document.dir === 'rtl' ? 'rotate-180' : ''} />}
            </button>
            </div>
            <p className="text-center text-[10px] text-gray-400 mt-2">
              مدعوم بواسطة الذكاء الاصطناعي (Gemini). تأكد دائماً من المعلومات من الكتاب المدرسي.
            </p>
        </div>
      </div>
    </div>
  );
};

export default ChatComponent;