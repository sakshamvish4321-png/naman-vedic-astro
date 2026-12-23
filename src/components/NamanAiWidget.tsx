import React, { useEffect, useRef, useState } from 'react';
import { MessageCircle, Mic, MicOff, Send, Volume2, X, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { apiFetch, buildWhatsappUrl } from '../lib/api';

interface ChatMsg {
  role: 'user' | 'assistant';
  text: string;
  aiAnswered?: boolean;
  route?: string;
  suggestions?: string[];
}

export const NamanAiWidget: React.FC = () => {
  const { lang, t, settings } = useApp();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [listening, setListening] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages([
      {
        role: 'assistant',
        text: t('aiGreeting'),
        suggestions:
          lang === 'hi'
            ? ['आज का राहु काल', 'रत्न एवं रुद्राक्ष', 'यज्ञ बुक करें']
            : lang === 'hinglish'
              ? ['Aaj ka Rahu Kaal', 'Gemstone advice', 'Yagya book karein']
              : ['Today Rahu Kaal', 'Gemstone remedies', 'Book a Yagya'],
      },
    ]);
  }, [lang, t]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  const sendMessage = async (textOverride?: string) => {
    const text = (textOverride ?? input).trim();
    if (!text || sending) return;
    setInput('');
    const nextHistory = [...messages, { role: 'user' as const, text }];
    setMessages(nextHistory);
    setSending(true);
    try {
      const res = await apiFetch<{ reply: string; suggestions?: string[]; route?: string; aiAnswered: boolean }>('/api/assistant', {
        method: 'POST',
        body: JSON.stringify({
          message: text,
          lang,
          history: nextHistory.slice(-12).map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: res.reply,
          aiAnswered: res.aiAnswered,
          route: res.route,
          suggestions: res.suggestions,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: t('errServer'),
          aiAnswered: false,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const speakText = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
    window.speechSynthesis.speak(utter);
  };

  const startVoice = () => {
    const w = window as unknown as {
      SpeechRecognition?: new () => { lang: string; onresult: (e: unknown) => void; onend: () => void; onerror: () => void; start: () => void };
      webkitSpeechRecognition?: new () => { lang: string; onresult: (e: unknown) => void; onend: () => void; onerror: () => void; start: () => void };
    };
    const Rec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Rec) return;
    try {
      const rec = new Rec();
      rec.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
      setListening(true);
      rec.onresult = (event: unknown) => {
        const ev = event as { results?: ArrayLike<ArrayLike<{ transcript?: string }>> };
        const txt = ev.results?.[0]?.[0]?.transcript;
        if (txt) {
          setInput(txt);
          sendMessage(txt);
        }
      };
      rec.onend = () => setListening(false);
      rec.onerror = () => setListening(false);
      rec.start();
    } catch {
      setListening(false);
    }
  };

  const waLink = buildWhatsappUrl(
    settings.whatsapp || '919935391671',
    `Namaste Swami Naman Maharaj Ji, I need guidance regarding: ${messages.filter((m) => m.role === 'user').slice(-1)[0]?.text || 'Astrology Consultation'}`
  );

  return (
    <div className="no-print">
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open NAMAN AI assistant"
          className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-40 h-12 px-4 rounded-full bg-[#1B1B3A] text-white border border-[rgba(255,179,0,0.65)] shadow-xl flex items-center gap-2 hover:bg-[#2A2A55] transition cursor-pointer"
        >
          <MessageCircle className="w-5 h-5 text-[#FFB300]" />
          <span className="text-sm font-semibold whitespace-nowrap">NAMAN AI</span>
        </button>
      )}

      {open && (
        <div
          role="dialog"
          aria-label="NAMAN AI Assistant"
          className="fixed bottom-4 right-3 left-3 sm:left-auto sm:w-[370px] sm:right-6 z-50 h-[72vh] max-h-[560px] rounded-2xl bg-white border border-[rgba(255,179,0,0.5)] shadow-2xl flex flex-col overflow-hidden animate-slide-up"
        >
          <div className="px-4 py-3 bg-[#1B1B3A] text-white flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold text-[#FFD54F]">{t('aiTitle')}</div>
              <div className="text-[11px] text-white/75">{t('aiSubtitle')}</div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={t('navClose')}
              className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-[#FFFDF8]">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-[#FF9800] text-[#1B1B3A] font-medium'
                      : 'bg-white border border-[rgba(255,179,0,0.35)] text-[#1B1B3A]'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{m.text}</p>
                  {m.role === 'assistant' && (
                    <div className="mt-2 pt-1.5 border-t border-[rgba(27,27,58,0.06)] flex flex-wrap items-center gap-3 text-[11px] text-[#6F6F8C]">
                      {m.aiAnswered !== undefined && (
                        <span>{m.aiAnswered ? t('statusAiAnswered') : t('statusCalculatedOnly')}</span>
                      )}
                      <button
                        type="button"
                        onClick={() => speakText(m.text)}
                        className="inline-flex items-center gap-1 hover:text-[#1B1B3A] cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        {t('aiSpeakReply')}
                      </button>
                      {m.route && (
                        <button
                          type="button"
                          onClick={() => {
                            navigate(m.route!);
                            setOpen(false);
                          }}
                          className="inline-flex items-center gap-1 text-[#00838F] font-medium hover:underline cursor-pointer"
                        >
                          <ExternalLink className="w-3 h-3" />
                          Open
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {m.role === 'assistant' && m.suggestions && idx === messages.length - 1 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {m.suggestions.slice(0, 3).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => sendMessage(s)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#FFF3D6] hover:bg-[#FFE4A8] text-xs font-medium text-[#1B1B3A] transition cursor-pointer"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {sending && (
              <div className="text-xs text-[#6F6F8C] px-2">{t('loading')}</div>
            )}
          </div>

          <div className="p-2.5 border-t border-[rgba(255,179,0,0.3)] bg-white space-y-2">
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-1.5 rounded-lg bg-[#E8F8F5] text-[#00695C] text-xs font-medium flex items-center justify-center gap-1.5 hover:bg-[#D0F0E9]"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              {t('chatWhatsapp')}
            </a>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="flex items-center gap-1.5"
            >
              <button
                type="button"
                onClick={startVoice}
                aria-label={listening ? t('aiVoiceStop') : t('aiVoiceStart')}
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 cursor-pointer ${
                  listening ? 'bg-red-100 text-red-700' : 'bg-[#FFF3D6] text-[#1B1B3A]'
                }`}
              >
                {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t('aiPlaceholder')}
                className="flex-1 h-10 px-3 rounded-xl border border-[rgba(255,179,0,0.4)] text-sm text-[#1B1B3A] focus:border-[#FF9800] focus:outline-none"
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                aria-label={t('aiSend')}
                className="w-10 h-10 rounded-xl bg-[#FF9800] text-[#1B1B3A] flex items-center justify-center shrink-0 disabled:opacity-50 cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
