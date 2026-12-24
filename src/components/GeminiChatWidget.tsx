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
        <div className="flex flex-col items-end gap-2">
          {whatsappConfig.enabled && waHref && (
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat on WhatsApp Desk"
              title={whatsappConfig.supportHours ? `WhatsApp Support (${whatsappConfig.supportHours})` : 'WhatsApp Support'}
              className="w-10 h-10 rounded-full bg-[#0D7A5F] text-white border border-white/60 shadow-lg hover:brightness-105 transition-transform active:scale-95 flex items-center justify-center shrink-0"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12.04 2a9.9 9.9 0 0 0-8.5 15.02L2 22l5.12-1.48A9.9 9.9 0 1 0 12.04 2m5.8 13.97c-.24.69-1.42 1.3-1.97 1.38-.52.08-1.18.11-1.91-.12-.44-.14-1-.32-1.72-.63-3.03-1.31-5-4.37-5.15-4.57-.15-.2-1.23-1.64-1.23-3.13s.78-2.22 1.05-2.52c.28-.3.61-.37.81-.37h.58c.19 0 .44-.07.69.53.26.62.88 2.15.96 2.3.07.15.12.33.02.53-.1.2-.15.33-.3.51-.15.18-.32.4-.45.54-.15.15-.31.32-.13.63.18.3.79 1.3 1.7 2.1 1.17 1.04 2.15 1.36 2.46 1.51.3.15.48.13.66-.08.18-.2.76-.89.96-1.2.2-.3.41-.25.69-.15.28.1 1.77.84 2.08.99.3.15.5.22.58.35.07.13.07.75-.18 1.44Z" />
              </svg>
            </a>
          )}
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
        </div>
      )}
    </div>
  );
};
