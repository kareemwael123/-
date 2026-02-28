import React, { useMemo, useState } from 'react';
import { Bot, Image as ImageIcon, KeyRound, Loader2, Sparkles, Wand2 } from 'lucide-react';
import { ChatMessage, NvidiaModel } from './types';
import { fetchNvidiaModels, generateImage, generateTextReply } from './services/nvidiaService';

const defaultTextModels = [
  'meta/llama-3.3-70b-instruct',
  'meta/llama-3.1-405b-instruct',
  'meta/llama-3.1-70b-instruct',
  'google/gemma-2-27b-it',
  'mistralai/mistral-large-2-instruct',
  'qwen/qwen2.5-72b-instruct',
];

const defaultImageModels = [
  'black-forest-labs/flux.1-dev',
  'black-forest-labs/flux.1-schnell',
  'stabilityai/stable-diffusion-xl-base-1.0',
  'stabilityai/stable-diffusion-3-medium',
];

function App() {
  const [apiKey, setApiKey] = useState(import.meta.env.VITE_NVIDIA_API_KEY || '');
  const [activeTab, setActiveTab] = useState<'text' | 'image'>('text');
  const [models, setModels] = useState<NvidiaModel[]>([]);
  const [loadingModels, setLoadingModels] = useState(false);
  const [modelsError, setModelsError] = useState<string | null>(null);

  const [textModel, setTextModel] = useState(defaultTextModels[0]);
  const [prompt, setPrompt] = useState('');
  const [chat, setChat] = useState<ChatMessage[]>([]);
  const [loadingText, setLoadingText] = useState(false);

  const [imageModel, setImageModel] = useState(defaultImageModels[0]);
  const [imagePrompt, setImagePrompt] = useState('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loadingImage, setLoadingImage] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const textModels = useMemo(() => {
    const fromApi = models
      .filter((model) => !model.id.toLowerCase().match(/(flux|stable|sdxl|image|diffusion|canvas)/))
      .map((m) => m.id);
    return Array.from(new Set([...defaultTextModels, ...fromApi]));
  }, [models]);

  const imageModels = useMemo(() => {
    const fromApi = models
      .filter((model) => model.id.toLowerCase().match(/(flux|stable|sdxl|image|diffusion|canvas)/))
      .map((m) => m.id);
    return Array.from(new Set([...defaultImageModels, ...fromApi]));
  }, [models]);

  const loadModels = async () => {
    if (!apiKey.trim()) {
      setModelsError('من فضلك أدخل NVIDIA API Key أولاً.');
      return;
    }

    setLoadingModels(true);
    setModelsError(null);
    try {
      const modelList = await fetchNvidiaModels(apiKey);
      setModels(modelList);
    } catch (error) {
      setModelsError('تعذر تحميل قائمة الموديلات. تأكد من المفتاح أو حاول لاحقاً.');
    } finally {
      setLoadingModels(false);
    }
  };

  const runTextModel = async () => {
    if (!prompt.trim() || !apiKey.trim() || loadingText) return;

    setActionError(null);
    setLoadingText(true);

    const userMessage: ChatMessage = { role: 'user', content: prompt };
    setChat((prev) => [...prev, userMessage]);
    setPrompt('');

    try {
      const reply = await generateTextReply(apiKey, textModel, [...chat, userMessage]);
      setChat((prev) => [...prev, { role: 'assistant', content: reply }]);
    } catch (error) {
      setActionError('فشل طلب الكتابة. جرّب موديل آخر أو تحقق من المفتاح.');
    } finally {
      setLoadingText(false);
    }
  };

  const runImageModel = async () => {
    if (!imagePrompt.trim() || !apiKey.trim() || loadingImage) return;

    setActionError(null);
    setLoadingImage(true);
    try {
      const url = await generateImage(apiKey, imageModel, imagePrompt);
      setImageUrl(url);
    } catch (error) {
      setActionError('فشل توليد الصورة. جرّب برومبت مختلف أو موديل آخر.');
    } finally {
      setLoadingImage(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 p-4 md:p-8">
      <div className="max-w-6xl mx-auto bg-white rounded-3xl shadow-lg border border-slate-200 overflow-hidden">
        <header className="p-6 md:p-8 bg-gradient-to-l from-green-900 via-emerald-700 to-teal-600 text-white">
          <h1 className="text-2xl md:text-4xl font-bold flex items-center gap-3">
            <Sparkles /> NVIDIA AI Studio
          </h1>
          <p className="mt-2 text-sm md:text-base text-emerald-50">
            منصة واحدة لتجربة موديلات الكتابة والصور من NVIDIA NIM API.
          </p>
        </header>

        <section className="p-6 border-b bg-slate-50">
          <label className="text-sm font-semibold text-slate-700 mb-2 block">NVIDIA API Key</label>
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <KeyRound className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="nvapi-..."
                className="w-full border border-slate-300 rounded-xl py-3 pr-10 pl-4 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <button
              onClick={loadModels}
              disabled={loadingModels}
              className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold disabled:opacity-60"
            >
              {loadingModels ? 'جارٍ التحميل...' : 'تحميل كل الموديلات'}
            </button>
          </div>
          {modelsError && <p className="text-red-600 text-sm mt-2">{modelsError}</p>}
        </section>

        <section className="p-6">
          <div className="inline-flex rounded-xl border border-slate-300 p-1 bg-slate-100 mb-6">
            <button
              onClick={() => setActiveTab('text')}
              className={`px-4 py-2 rounded-lg text-sm font-bold ${activeTab === 'text' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600'}`}
            >
              <span className="inline-flex items-center gap-2"><Bot size={16} /> موديلات الكتابة</span>
            </button>
            <button
              onClick={() => setActiveTab('image')}
              className={`px-4 py-2 rounded-lg text-sm font-bold ${activeTab === 'image' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600'}`}
            >
              <span className="inline-flex items-center gap-2"><ImageIcon size={16} /> موديلات الصور</span>
            </button>
          </div>

          {actionError && <p className="mb-4 text-sm text-red-600">{actionError}</p>}

          {activeTab === 'text' ? (
            <div>
              <label className="text-sm font-semibold text-slate-700 mb-2 block">موديل الكتابة</label>
              <select
                value={textModel}
                onChange={(e) => setTextModel(e.target.value)}
                className="w-full border border-slate-300 rounded-xl p-3 mb-4"
              >
                {textModels.map((model) => (
                  <option key={model} value={model}>{model}</option>
                ))}
              </select>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 h-80 overflow-auto space-y-3 mb-4">
                {chat.length === 0 && <p className="text-slate-500 text-sm">ابدأ محادثة مع أي موديل كتابة من NVIDIA.</p>}
                {chat.map((message, idx) => (
                  <div key={idx} className={`p-3 rounded-xl text-sm whitespace-pre-wrap ${message.role === 'user' ? 'bg-emerald-100 mr-8' : 'bg-white ml-8 border border-slate-200'}`}>
                    <strong>{message.role === 'user' ? 'أنت' : 'الموديل'}:</strong> {message.content}
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="اكتب البرومبت..."
                  className="flex-1 border border-slate-300 rounded-xl p-3 min-h-24"
                />
                <button
                  onClick={runTextModel}
                  disabled={loadingText || !prompt.trim()}
                  className="px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold disabled:opacity-60"
                >
                  {loadingText ? <Loader2 className="animate-spin" size={20} /> : 'إرسال'}
                </button>
              </div>
            </div>
          ) : (
            <div>
              <label className="text-sm font-semibold text-slate-700 mb-2 block">موديل الصور</label>
              <select
                value={imageModel}
                onChange={(e) => setImageModel(e.target.value)}
                className="w-full border border-slate-300 rounded-xl p-3 mb-4"
              >
                {imageModels.map((model) => (
                  <option key={model} value={model}>{model}</option>
                ))}
              </select>

              <div className="flex gap-2 mb-4">
                <input
                  value={imagePrompt}
                  onChange={(e) => setImagePrompt(e.target.value)}
                  placeholder="اكتب وصف الصورة المطلوبة..."
                  className="flex-1 border border-slate-300 rounded-xl p-3"
                />
                <button
                  onClick={runImageModel}
                  disabled={loadingImage || !imagePrompt.trim()}
                  className="px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold disabled:opacity-60 inline-flex items-center gap-2"
                >
                  {loadingImage ? <Loader2 className="animate-spin" size={20} /> : <><Wand2 size={16} /> توليد</>}
                </button>
              </div>

              <div className="rounded-2xl border border-dashed border-slate-300 min-h-80 bg-slate-50 flex items-center justify-center p-4">
                {imageUrl ? (
                  <img src={imageUrl} alt="Generated by NVIDIA" className="max-h-[28rem] rounded-xl shadow-md" />
                ) : (
                  <p className="text-slate-500 text-sm">الصورة الناتجة ستظهر هنا.</p>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default App;
