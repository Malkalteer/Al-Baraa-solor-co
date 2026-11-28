import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Send, Bot, User, Sparkles, Loader2, RefreshCw, ClipboardList } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { api } from '../lib/api';
import { cx } from '../lib/format';

interface Msg { role: 'user' | 'model'; text: string; isError?: boolean }

const GREETING: Msg = {
  role: 'model',
  text: 'أهلاً بك في البراء للطاقة الشمسية! ☀️ أنا مستشارك الذكي. أخبرني ما الأجهزة التي تريد تشغيلها، وسأساعدك في اختيار المنظومة المناسبة.',
};

const SUGGESTIONS = ['كم لوح أحتاج لتشغيل براد وغسالة وإنارة؟', 'ما الفرق بين بطاريات الليثيوم والجل؟', 'بدي شغّل غطاس 5 حصان، شو بحتاج؟'];

const AIChat: React.FC = () => {
  const { data } = useSite();
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Msg[]>([GREETING]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, loading]);

  if (!data?.settings.ai?.enabled || data.settings.sections?.showAiChat === false) return null;

  const send = async (text = input) => {
    const t = text.trim();
    if (!t || loading) return;
    setInput('');
    const next = [...messages, { role: 'user' as const, text: t }];
    setMessages(next);
    setLoading(true);
    try {
      const history = next.filter((m) => !m.isError).slice(1).slice(-20);
      const { text: reply } = await api.post<{ text: string }>('/api/public/chat', { messages: history.map(({ role, text }) => ({ role, text })) });
      setMessages((m) => [...m, { role: 'model', text: reply }]);
    } catch (e) {
      setMessages((m) => [...m, { role: 'model', text: (e as Error).message, isError: true }]);
    } finally {
      setLoading(false);
    }
  };

  const toOrder = () => {
    const summary = messages.filter((m) => m.role === 'user').map((m) => `- ${m.text}`).join('\n');
    navigate('/order', { state: { source: 'chat', message: `من محادثة المستشار الذكي:\n${summary}`.slice(0, 1900) } });
  };

  const userCount = messages.filter((m) => m.role === 'user').length;

  return (
    <section id="ai-chat" className="py-20 bg-white dark:bg-dark-bg relative overflow-hidden">
      <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 bg-primary-100 dark:bg-primary-900/20 rounded-full blur-3xl opacity-50" />
      <div className="max-w-4xl mx-auto px-4 relative z-10">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 px-4 py-1 rounded-full text-sm font-bold mb-4 border border-primary-200 dark:border-primary-800">
            <Sparkles size={16} /> مدعوم بالذكاء الاصطناعي
          </div>
          <h2 className="section-title">اسأل مستشارنا الذكي</h2>
          <p className="text-gray-600 dark:text-gray-400">احصل على إجابات فورية حول المنظومات والأجهزة والبطاريات، ثم حوّل استشارتك إلى طلب بضغطة.</p>
        </div>

        <div className="card shadow-2xl overflow-hidden h-[560px] flex flex-col">
          <div className="bg-primary-600 p-4 flex items-center justify-between text-white">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 p-2 rounded-full"><Bot size={24} /></div>
              <div>
                <h3 className="font-bold">مستشار البراء الذكي</h3>
                <div className="flex items-center gap-1 text-xs text-primary-100"><span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" /> متصل الآن</div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {userCount > 0 && (
                <button onClick={toOrder} className="btn btn-sm bg-white text-primary-700 hover:bg-gray-100"><ClipboardList size={16} /> حوّلها لطلب</button>
              )}
              <button onClick={() => setMessages([GREETING])} className="p-2 hover:bg-white/10 rounded-full" title="محادثة جديدة" aria-label="محادثة جديدة"><RefreshCw size={18} /></button>
            </div>
          </div>

          <div ref={bodyRef} className="flex-1 overflow-y-auto p-5 space-y-4 bg-gray-50 dark:bg-[#0f172a]/50">
            {messages.map((m, i) => (
              <div key={i} className={cx('flex items-start gap-3', m.role === 'user' && 'flex-row-reverse')}>
                <div className={cx('w-8 h-8 rounded-full flex items-center justify-center shrink-0', m.role === 'user' ? 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300' : 'bg-primary-100 dark:bg-primary-900 text-primary-600 dark:text-primary-400')}>
                  {m.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                </div>
                <div className={cx('max-w-[80%] p-4 rounded-2xl leading-relaxed text-sm md:text-base whitespace-pre-line',
                  m.isError ? 'bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-300' :
                  m.role === 'user' ? 'bg-primary-600 text-white rounded-tr-none' : 'bg-white dark:bg-dark-card text-gray-800 dark:text-gray-200 border border-gray-100 dark:border-gray-700 rounded-tl-none shadow-sm')}>
                  {m.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900 text-primary-600 flex items-center justify-center"><Bot size={16} /></div>
                <div className="bg-white dark:bg-dark-card p-4 rounded-2xl rounded-tl-none border border-gray-100 dark:border-gray-700"><Loader2 className="animate-spin text-primary-500" size={20} /></div>
              </div>
            )}
            {userCount === 0 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {SUGGESTIONS.map((s) => (
                  <button key={s} onClick={() => send(s)} className="text-sm bg-white dark:bg-dark-card border border-primary-200 dark:border-primary-800 text-primary-700 dark:text-primary-300 rounded-full px-4 py-2 hover:bg-primary-50 dark:hover:bg-primary-900/30">{s}</button>
                ))}
              </div>
            )}
          </div>

          <form onSubmit={(e) => { e.preventDefault(); send(); }} className="p-4 bg-white dark:bg-dark-card border-t border-gray-100 dark:border-gray-700 flex gap-2">
            <input value={input} onChange={(e) => setInput(e.target.value)} maxLength={1500} placeholder="اكتب سؤالك هنا..." className="input flex-1" disabled={loading} />
            <button type="submit" disabled={loading || !input.trim()} className="btn bg-primary-600 hover:bg-primary-700 text-white px-4" aria-label="إرسال">
              {loading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} className="rotate-180" />}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};

export default AIChat;
