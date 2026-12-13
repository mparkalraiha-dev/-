import { FormEvent, useRef, useState } from 'react';
import { Check, ChevronRight, Copy, RotateCcw, Send, MessageSquare } from 'lucide-react';

interface AiAssistantSectionProps {
  onBack?: () => void;
}

interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
}

const SUGGESTED_QUESTIONS = [
  'اشرح لي معنى سورة العصر والدروس المستفادة منها',
  'اذكر لي أدعية مأثورة لتفريج الهم والبركة في الرزق',
  'ما فضل الصدقة الجارية وسقيا الماء؟',
  'كيف أحسب زكاة المال وما شروطها؟',
];

export default function AiAssistantSection({ onBack }: AiAssistantSectionProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const listEndRef = useRef<HTMLDivElement | null>(null);

  const sendQuestion = async (questionText: string) => {
    const clean = questionText.trim();
    if (!clean || loading) return;

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: clean,
    };

    const nextHistory = messages.map((m) => ({ role: m.role, text: m.text }));
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/ai/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: clean,
          history: nextHistory,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'تعذر الاتصال بالخادم، يرجى المحاولة مرة أخرى.');
      }

      const replyText = typeof data.reply === 'string' ? data.reply.trim() : '';
      if (!replyText) {
        throw new Error('لم يرد جواب من الخادم، يرجى إعادة المحاولة.');
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `m-${Date.now()}`,
          role: 'model',
          text: replyText,
        },
      ]);

      setTimeout(() => {
        listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : 'حدث خطأ أثناء الاتصال بالخادم، يرجى المحاولة مجدداً.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendQuestion(input);
  };

  const handleCopy = async (msg: Message) => {
    try {
      await navigator.clipboard.writeText(msg.text);
      setCopiedId(msg.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#CFE0D6] dark:border-[#19382C] pb-4">
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-[#CFE0D6] dark:border-[#19382C] bg-white dark:bg-[#0D1F18] hover:bg-[#E7F2EC] dark:hover:bg-[#142D23] transition-colors"
              aria-label="العودة إلى الصفحة الرئيسية"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          )}
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#0D2118] dark:text-[#ECF5F0]">
              المساعد الإسلامي الذكي
            </h2>
            <p className="text-sm text-[#496356] dark:text-[#9AC0AC]">
              اسأل عن تفسير آية، شرح حديث، أذكار مأثورة، أو أحكام الصدقة والزكاة
            </p>
          </div>
        </div>

        {messages.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setMessages([]);
              setError(null);
            }}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-[#CFE0D6] dark:border-[#19382C] bg-white dark:bg-[#0D1F18] text-sm font-medium inline-flex items-center gap-2 hover:bg-[#E7F2EC] dark:hover:bg-[#142D23] transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
            <span>محادثة جديدة</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Conversation Area */}
        <section className="lg:col-span-8 rounded-2xl border border-[#CFE0D6] dark:border-[#19382C] bg-white dark:bg-[#0D1F18] flex flex-col min-h-[480px] max-h-[660px]">
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
            {messages.length === 0 ? (
              <div className="py-10 text-center space-y-4 max-w-lg mx-auto">
                <div className="w-14 h-14 rounded-2xl bg-[#0D6E48] text-white flex items-center justify-center mx-auto">
                  <MessageSquare className="w-7 h-7" />
                </div>
                <h3 className="text-lg font-bold text-[#0D2118] dark:text-[#ECF5F0]">
                  أهلاً بك في المساعد الذكي لبوابة الجنة
                </h3>
                <p className="text-sm text-[#496356] dark:text-[#9AC0AC] leading-relaxed">
                  اكتب سؤالك في الأسفل أو اختر أحد الأسئلة المقترحة للحصول على شرح واضح وموثوق باللغة العربية.
                </p>
              </div>
            ) : (
              messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isUser ? 'items-start' : 'items-end'}`}
                  >
                    <div
                      className={`max-w-[90%] sm:max-w-[82%] rounded-2xl px-4 py-3.5 text-sm sm:text-base leading-relaxed whitespace-pre-wrap ${
                        isUser
                          ? 'bg-[#0D6E48] text-white'
                          : 'bg-[#F2F7F4] dark:bg-[#132920] border border-[#CFE0D6] dark:border-[#19382C] text-[#0D2118] dark:text-[#ECF5F0]'
                      }`}
                    >
                      {msg.text}
                    </div>
                    {!isUser && (
                      <button
                        type="button"
                        onClick={() => handleCopy(msg)}
                        className="mt-1.5 px-2 py-1 text-xs text-[#496356] dark:text-[#9AC0AC] hover:text-[#0D6E48] dark:hover:text-[#34C78D] inline-flex items-center gap-1 transition-colors"
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>تم النسخ</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>نسخ الإجابة</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                );
              })
            )}

            {loading && (
              <div className="flex items-end flex-col">
                <div className="rounded-2xl px-4 py-3 bg-[#F2F7F4] dark:bg-[#132920] border border-[#CFE0D6] dark:border-[#19382C] text-sm text-[#496356] dark:text-[#9AC0AC]">
                  جاري إعداد الإجابة...
                </div>
              </div>
            )}

            {error && (
              <div className="rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 p-4 text-sm text-rose-800 dark:text-rose-200">
                {error}
              </div>
            )}

            <div ref={listEndRef} />
          </div>

          <form
            onSubmit={handleSubmit}
            className="p-4 border-t border-[#CFE0D6] dark:border-[#19382C] flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="اكتب سؤالك هنا (مثال: ما معنى الآية، أو دعاء للوالدين)..."
              disabled={loading}
              className="flex-1 min-h-[46px] px-4 py-2.5 rounded-xl border border-[#CFE0D6] dark:border-[#19382C] bg-[#F2F7F4] dark:bg-[#07140F] text-sm focus:outline-none focus:ring-2 focus:ring-[#0D6E48]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#0D6E48] hover:bg-[#095336] disabled:opacity-50 text-white text-sm font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>إرسال</span>
              <Send className="w-4 h-4 rotate-180" />
            </button>
          </form>
        </section>

        {/* Suggested Prompts Sidebar */}
        <aside className="lg:col-span-4 rounded-2xl border border-[#CFE0D6] dark:border-[#19382C] bg-white dark:bg-[#0D1F18] p-6 space-y-4">
          <h3 className="text-base font-bold text-[#0D2118] dark:text-[#ECF5F0]">
            أسئلة مقترحة سريعة
          </h3>
          <div className="space-y-2.5">
            {SUGGESTED_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                disabled={loading}
                onClick={() => sendQuestion(q)}
                className="w-full min-h-[48px] p-3.5 rounded-xl border border-[#CFE0D6] dark:border-[#19382C] bg-[#F2F7F4] dark:bg-[#07140F] hover:bg-[#E7F2EC] dark:hover:bg-[#142D23] text-right text-sm font-medium text-[#0D2118] dark:text-[#ECF5F0] transition-colors cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>
          <p className="text-xs text-[#496356] dark:text-[#9AC0AC] leading-relaxed pt-2 border-t border-[#CFE0D6] dark:border-[#19382C]">
            ملاحظة: الإجابات للتثقيف والتدبر العام، وفي الفتاوى الشرعية الخاصة يُرجى مراجعة أهل العلم ودار الإفتاء.
          </p>
        </aside>
      </div>
    </div>
  );
}
