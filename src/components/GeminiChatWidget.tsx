import React, { useEffect, useRef, useState } from 'react';
import { useStore } from '../context/StoreContext';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const INITIAL_GREETING: Message = {
  role: 'assistant',
  content:
    'Namaste! I am AstroBot, your guide for gemstones, Rudraksha, malas, puja & Vastu products, astrology consultations, and order support.',
};

export const GeminiChatWidget: React.FC = () => {
  const { whatsappConfig, navigate } = useStore();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([INITIAL_GREETING]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const cleanedPhone = (whatsappConfig.phoneNumber || '').replace(/\D/g, '');
  const waHref = cleanedPhone
    ? `https://wa.me/${cleanedPhone}?text=${encodeURIComponent(whatsappConfig.defaultMessage || 'Namaste! I need assistance.')}`
    : '';

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const userMsg = input.trim();
    if (!userMsg || loading) return;

    setInput('');
    const newMessages: Message[] = [...messages, { role: 'user', content: userMsg }];
    setMessages(newMessages);
    setLoading(true);

    try {
      const res = await fetch('/api/v1/gemini-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages }),
      });

      let data: { success?: boolean; reply?: string; error?: string } = {};
      try {
        data = await res.json();
      } catch {
        data = {};
      }

      if (res.ok && data.success && data.reply) {
        setMessages([...newMessages, { role: 'assistant', content: data.reply }]);
      } else {
        setMessages([
          ...newMessages,
          {
            role: 'assistant',
            content: data.error || 'Sorry, I could not connect right now. Please try again or message our WhatsApp Desk.',
          },
        ]);
      }
    } catch {
      setMessages([
        ...newMessages,
        {
          role: 'assistant',
          content: 'Network error. Please check your connection and try again.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-20 lg:bottom-6 right-3 sm:right-6 z-40 flex flex-col items-end">
      {isOpen ? (
        <div
          role="dialog"
          aria-label="AstroBot Support & Guide"
          className="w-[min(23rem,calc(100vw-1.5rem))] h-[460px] rounded-2xl bg-white border border-slate-200 shadow-2xl flex flex-col overflow-hidden animate-fade-up"
        >
          {/* Header */}
          <div className="bg-[#0B101E] text-white px-4 py-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-2.5 h-2.5 rounded-full bg-[#F4C95D] shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <p className="font-headline font-bold text-sm leading-tight truncate">AstroBot Guide &amp; Support</p>
                <p className="text-[10px] text-slate-300 truncate">{whatsappConfig.supportHours || 'Instant Vedic & Order Help'}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close chat"
              className="w-7 h-7 rounded-full hover:bg-white/10 flex items-center justify-center text-slate-300 hover:text-white transition-colors cursor-pointer shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                close
              </span>
            </button>
          </div>

          {/* Scrollable Message Thread */}
          <div className="flex-1 p-3 overflow-y-auto space-y-2.5 bg-slate-50">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div
                  className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-xs font-body leading-relaxed whitespace-pre-wrap ${
                    m.role === 'user'
                      ? 'bg-[#265D66] text-white rounded-br-none'
                      : 'bg-white border border-slate-200 text-slate-800 rounded-bl-none shadow-sm'
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-white border border-slate-200 px-3 py-2 rounded-2xl text-xs text-slate-500 shadow-sm flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full border-2 border-[#265D66] border-t-transparent animate-spin" />
                  <span>Thinking...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Merged WhatsApp & Support Ticket Quick Bar */}
          <div className="px-2.5 py-2 bg-slate-50 border-t border-slate-200 flex items-center gap-1.5">
            {whatsappConfig.enabled && waHref && (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-1.5 h-8 px-2.5 rounded-lg bg-[#0D7A5F] text-white text-[11px] font-semibold hover:opacity-95 transition-opacity whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                  chat
                </span>
                WhatsApp Desk
              </a>
            )}
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                navigate('contact');
              }}
              className="flex-1 inline-flex items-center justify-center gap-1.5 h-8 px-2.5 rounded-lg bg-white border border-slate-200 text-slate-700 text-[11px] font-semibold hover:border-[#265D66] hover:text-[#265D66] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                support_agent
              </span>
              Support Ticket
            </button>
          </div>

          {/* Input form */}
          <form onSubmit={handleSend} className="p-2.5 bg-white border-t border-slate-200 flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={2000}
              placeholder="Ask about gemstones, products, or orders..."
              className="flex-1 h-9 px-3 text-xs bg-slate-100 border-0 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#265D66]/30 focus:bg-white transition-colors"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="w-9 h-9 rounded-xl bg-[#265D66] text-white flex items-center justify-center hover:bg-[#1d4950] transition-colors disabled:opacity-40 disabled:pointer-events-none cursor-pointer shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                send
              </span>
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open AstroBot Support & Guide"
          className="w-10 h-10 rounded-full bg-[#265D66] text-white border border-white/50 shadow-lg hover:brightness-105 transition-transform active:scale-95 flex items-center justify-center cursor-pointer shrink-0"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            voice_chat
          </span>
        </button>
      )}
    </div>
  );
};
