import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Bot,
  X,
  Send,
  RotateCcw,
  ArrowUpRight,
  MessageCircle,
} from 'lucide-react';

export function openAIChatbot(initialPrompt = '') {
  window.dispatchEvent(new CustomEvent('open-ai-chatbot', { detail: { prompt: initialPrompt } }));
}

const INITIAL_SUGGESTIONS = [
  'Berapa harga cuci mobil & motor?',
  'Rekomendasi toko cuci terbaik',
  'Bagaimana jika tidak ada sumber air?',
  'Aturan reschedule jika hujan',
];

const WELCOME_MSG = {
  id: 'welcome',
  role: 'assistant',
  content:
    'Halo! Saya Asisten AI CarWashHub. Tanyakan apa saja seputar estimasi harga, rekomendasi toko, paket Eco Waterless, aturan hujan, GPS & chat, atau cek pesanan Anda.',
  actions: [
    { label: 'Lihat Layanan & Kalkulator', to: '/layanan' },
    { label: 'Cari Toko Terdekat', to: '/' },
  ],
  suggestions: INITIAL_SUGGESTIONS,
};

export default function AIChatbot() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([WELCOME_MSG]);
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const endRef = useRef(null);
  const inputRef = useRef(null);

  // Event global agar tombol "Tanya AI" di Navbar/Footer bisa membuka chatbot
  useEffect(() => {
    const onOpen = (e) => {
      setIsOpen(true);
      const prefill = e?.detail?.prompt;
      if (prefill) {
        setTimeout(() => sendPrompt(prefill), 150);
      }
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('open-ai-chatbot', onOpen);
    document.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('open-ai-chatbot', onOpen);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  useEffect(() => {
    if (isOpen) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => inputRef.current?.focus(), 120);
    }
  }, [isOpen, messages, thinking]);

  const sendPrompt = async (rawText) => {
    const text = String(rawText || '').trim();
    if (!text || thinking) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: text,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput('');
    setThinking(true);

    try {
      const history = nextMessages
        .filter((m) => m.id !== 'welcome')
        .slice(-6)
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await api.post('/ai-chat', { message: text, history });
      const data = res.data || {};
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: data.reply || 'Maaf, saya belum bisa memproses pertanyaan itu.',
          actions: data.actions || [],
          suggestions: data.suggestions || [],
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content:
            'Koneksi ke server AI sedang tidak tersedia. Pastikan backend berjalan di port 4000, atau jelajahi halaman Layanan dan Beranda untuk informasi lengkap.',
          actions: [
            { label: 'Buka Layanan & Kalkulator', to: '/layanan' },
            { label: 'Buka Blog Tips', to: '/blog' },
          ],
          suggestions: INITIAL_SUGGESTIONS,
        },
      ]);
    } finally {
      setThinking(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendPrompt(input);
  };

  const handleReset = () => {
    setMessages([WELCOME_MSG]);
    setInput('');
  };

  const handleNavigate = (to) => {
    setIsOpen(false);
    navigate(to);
  };

  const latestAssistant = [...messages].reverse().find((m) => m.role === 'assistant');
  const activeSuggestions =
    user?.role === 'customer' && messages.length === 1
      ? ['Cek status pesanan saya', ...INITIAL_SUGGESTIONS.slice(0, 3)]
      : latestAssistant?.suggestions || INITIAL_SUGGESTIONS;

  return (
    <>
      {/* Tombol Floating Launcher */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Buka Asisten AI CarWashHub"
          className="btn-press fixed bottom-5 right-5 z-50 h-13 px-5 rounded-full bg-[#111315] hover:bg-[#0e6b77] text-white shadow-lg shadow-black/15 flex items-center gap-2.5 text-sm font-semibold border border-white/10"
        >
          <span className="w-7 h-7 rounded-full bg-[#0e6b77] flex items-center justify-center">
            <Bot className="w-4 h-4 text-white" aria-hidden="true" />
          </span>
          <span>Tanya Asisten AI</span>
        </button>
      )}

      {/* Drawer / Panel Chatbot */}
      {isOpen && (
        <aside
          role="dialog"
          aria-label="Asisten AI CarWashHub"
          className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-[400px] h-[min(600px,84vh)] z-50 bg-white rounded-2xl border border-[#e3dfd6] shadow-2xl shadow-black/15 flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="px-4 py-3.5 bg-[#111315] text-white flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#0e6b77] flex items-center justify-center shrink-0">
                <Bot className="w-5 h-5 text-white" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="font-heading font-bold text-sm leading-tight truncate">
                  Asisten AI CarWashHub
                </p>
                <p className="text-[11px] text-[#a7b2bc] flex items-center gap-1.5 mt-0.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
                  <span>Online · Terhubung data toko & layanan</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleReset}
                aria-label="Reset percakapan"
                title="Mulai obrolan baru"
                className="w-10 h-10 rounded-xl hover:bg-white/10 flex items-center justify-center text-white/80 hover:text-white transition"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Tutup Asisten AI"
                className="w-10 h-10 rounded-xl hover:bg-white/10 flex items-center justify-center text-white/80 hover:text-white transition"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Daftar Pesan */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#f6f5f1]">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div key={msg.id} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
                  <div
                    className={`max-w-[86%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-wrap ${
                      isUser
                        ? 'bg-[#0e6b77] text-white rounded-br-sm'
                        : 'bg-white text-[#111315] border border-[#e3dfd6] rounded-bl-sm'
                    }`}
                  >
                    {msg.content}
                  </div>

                  {/* Tombol Navigasi Cepat dari AI */}
                  {!isUser && msg.actions && msg.actions.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2 max-w-[90%]">
                      {msg.actions.map((act) => (
                        <button
                          key={act.label + act.to}
                          type="button"
                          onClick={() => handleNavigate(act.to)}
                          className="btn-press inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white hover:bg-[#e6f3f4] text-[#08434b] border border-[#cfc9bc] text-xs font-semibold transition"
                        >
                          <span>{act.label}</span>
                          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {thinking && (
              <div className="flex items-start">
                <div className="bg-white border border-[#e3dfd6] rounded-2xl rounded-bl-sm px-4 py-2.5 text-xs text-[#5c656e] flex items-center gap-2">
                  <MessageCircle className="w-3.5 h-3.5 text-[#0e6b77]" aria-hidden="true" />
                  <span>Asisten sedang menyiapkan jawaban...</span>
                </div>
              </div>
            )}

            <div ref={endRef} />
          </div>

          {/* Saran Pertanyaan Cepat */}
          {activeSuggestions.length > 0 && !thinking && (
            <div className="px-3.5 py-2 bg-white border-t border-[#e3dfd6] flex gap-1.5 overflow-x-auto">
              {activeSuggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => sendPrompt(s)}
                  className="shrink-0 px-3 py-1.5 rounded-full bg-[#f6f5f1] hover:bg-[#e6f3f4] text-[#3f464d] hover:text-[#08434b] border border-[#e3dfd6] text-[11px] font-medium transition"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          {/* Form Input */}
          <form
            onSubmit={handleSubmit}
            className="p-3 bg-white border-t border-[#e3dfd6] flex items-center gap-2"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tulis pertanyaan Anda..."
              aria-label="Ketik pertanyaan untuk Asisten AI"
              className="flex-1 h-11 px-3.5 rounded-xl bg-[#f6f5f1] border border-[#e3dfd6] text-sm text-[#111315] placeholder:text-[#7c848c] focus:bg-white focus:border-[#0e6b77] focus:outline-none transition"
            />
            <button
              type="submit"
              disabled={thinking || !input.trim()}
              aria-label="Kirim pesan"
              className="btn-press w-11 h-11 rounded-xl bg-[#0e6b77] hover:bg-[#0a545e] disabled:bg-[#cfc9bc] text-white flex items-center justify-center shrink-0 transition"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>
        </aside>
      )}
    </>
  );
}
