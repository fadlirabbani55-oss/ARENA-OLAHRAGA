import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from 'react';
import {
  Loader2,
  MessageSquare,
  RotateCcw,
  SendHorizontal,
  X,
} from 'lucide-react';
import { SportsSpot } from '../types/sports';

interface ChatMessage {
  id: string;
  role: 'assistant' | 'user' | 'error';
  content: string;
  timestamp: string;
  retryPrompt?: string;
}

interface ChatAssistantProps {
  spots: SportsSpot[];
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  pendingPrompt: string | null;
  onPendingPromptHandled: () => void;
}

const SESSION_STORAGE_KEY = 'lsh_n8n_session_id';

const QUICK_PROMPTS = [
  'Rekomendasi tempat olahraga gratis terdekat',
  'Lapangan futsal dengan lampu malam',
  'Jam paling sepi di Running Track Stadion Utama',
];

function createSessionId(): string {
  return `lsh_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function formatTimeNow(): string {
  return new Date().toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function createWelcomeMessage(): ChatMessage {
  return {
    id: 'welcome',
    role: 'assistant',
    content:
      'Halo! Saya asisten Local Sports Hub. Tanyakan rekomendasi lapangan, tarif sewa, fasilitas, atau jadwal ramai di sekitar Anda.',
    timestamp: formatTimeNow(),
  };
}

export function ChatAssistant({
  spots,
  isOpen,
  onOpenChange,
  pendingPrompt,
  onPendingPromptHandled,
}: ChatAssistantProps) {
  const [sessionId, setSessionId] = useState<string>(() => {
    try {
      const existing = localStorage.getItem(SESSION_STORAGE_KEY);
      if (existing && /^[a-zA-Z0-9_-]{6,80}$/.test(existing)) {
        return existing;
      }
    } catch {
      // Ignore storage access errors
    }
    return createSessionId();
  });

  const [messages, setMessages] = useState<ChatMessage[]>(() => [createWelcomeMessage()]);
  const [inputValue, setInputValue] = useState('');
  const [isSending, setIsSending] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(SESSION_STORAGE_KEY, sessionId);
    } catch {
      // Ignore storage errors
    }
  }, [sessionId]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      window.setTimeout(() => {
        textareaRef.current?.focus();
      }, 60);
    }
  }, [isOpen, messages, isSending]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        onOpenChange(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onOpenChange]);

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isSending) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: formatTimeNow(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsSending(true);

    try {
      const compactSpots = spots.slice(0, 15).map((spot) => ({
        nama: spot.nama,
        jenis: spot.jenis,
        lokasi: spot.lokasi,
        biaya: spot.biaya,
        jamOperasional: spot.jamOperasional,
        waktuRamai: spot.waktuRamai,
        pencahayaanMalam: spot.pencahayaanMalam,
        fasilitas: spot.fasilitas,
        catatanUnik: spot.catatanUnik,
      }));

      const requestBody = {
        message: trimmed,
        sessionId,
        spots: compactSpots,
      };

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      const contentType = response.headers.get('content-type') || '';
      let data: { reply?: string; error?: string } | null = null;

      if (contentType.includes('application/json')) {
        data = (await response.json()) as { reply?: string; error?: string };
      }

      const isMissingApiRoute =
        response.status === 404 ||
        response.status === 405 ||
        (response.ok && contentType.includes('text/html'));

      if (!data && isMissingApiRoute) {
        const directResponse = await fetch(
          'https://automation-n8n.ayt7rd.easypanel.host/webhook/fc91e1ec-1d8f-4097-831b-80863ec97d5f',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json, text/plain;q=0.9, */*;q=0.8',
            },
            body: JSON.stringify({
              chatInput: trimmed,
              message: trimmed,
              text: trimmed,
              sessionId,
              source: 'Local Sports Hub',
              timestamp: new Date().toISOString(),
              spots: compactSpots,
            }),
          },
        );

        const directRaw = await directResponse.text();
        if (directResponse.ok && directRaw.trim()) {
          let extractedReply = directRaw.trim();
          try {
            const parsed = JSON.parse(directRaw) as unknown;
            const firstItem = Array.isArray(parsed) ? parsed[0] : parsed;
            if (firstItem && typeof firstItem === 'object') {
              const record = firstItem as Record<string, unknown>;
              const candidate =
                record.output ??
                record.reply ??
                record.response ??
                record.text ??
                record.message ??
                record.answer;
              if (typeof candidate === 'string' && candidate.trim()) {
                extractedReply = candidate.trim();
              }
            }
          } catch {
            // Keep plain text response
          }
          data = { reply: extractedReply };
        }
      }

      if (!data || !data.reply) {
        const errorText =
          data?.error || 'Terjadi kendala saat menerima balasan dari asisten.';
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: 'error',
            content: errorText,
            timestamp: formatTimeNow(),
            retryPrompt: trimmed,
          },
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          role: 'assistant',
          content: data.reply as string,
          timestamp: formatTimeNow(),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'error',
          content:
            'Tidak dapat menjangkau server chat. Pastikan koneksi internet stabil lalu coba lagi.',
          timestamp: formatTimeNow(),
          retryPrompt: trimmed,
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  useEffect(() => {
    if (isOpen && pendingPrompt) {
      const promptToSend = pendingPrompt;
      onPendingPromptHandled();
      void sendMessage(promptToSend);
    }
  }, [isOpen, pendingPrompt]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(inputValue);
  };

  const handleTextareaKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void sendMessage(inputValue);
    }
  };

  const handleResetChat = () => {
    setSessionId(createSessionId());
    setMessages([createWelcomeMessage()]);
    setInputValue('');
  };

  const showQuickPrompts = messages.length === 1 && !isSending;

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          onClick={() => onOpenChange(true)}
          aria-label="Buka asisten olahraga"
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 px-4 py-3 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 active:bg-blue-900 rounded-xl shadow-lg border border-blue-800/30 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
        >
          <MessageSquare className="w-4 h-4" aria-hidden="true" />
          <span>Asisten Olahraga</span>
        </button>
      )}

      {isOpen && (
        <aside
          aria-label="Asisten Chat Local Sports Hub"
          className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-40 w-[calc(100vw-2rem)] sm:w-[410px] h-[min(600px,82vh)] bg-white border border-slate-200 rounded-xl shadow-xl flex flex-col overflow-hidden"
        >
          {/* Chat Header */}
          <div className="px-4 py-3.5 bg-slate-900 text-white flex items-center justify-between gap-3 shrink-0">
            <div className="min-w-0">
              <h2 className="font-display text-xl font-bold tracking-tight leading-none truncate">
                Asisten Local Sports Hub
              </h2>
              <p className="mt-1 text-xs text-slate-300 truncate">
                Siap membantu cari tempat olahraga
              </p>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleResetChat}
                disabled={isSending}
                title="Mulai percakapan baru"
                aria-label="Mulai percakapan baru"
                className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 disabled:opacity-50 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                title="Tutup chat"
                aria-label="Tutup chat"
                className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Messages Feed */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5 bg-white">
            {messages.map((msg) => {
              if (msg.role === 'user') {
                return (
                  <div key={msg.id} className="flex flex-col items-end">
                    <div className="max-w-[85%] bg-blue-700 text-white rounded-xl rounded-br-xs px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap break-words">
                      {msg.content}
                    </div>
                    <span className="mt-1 font-mono-tabular text-[11px] text-slate-400">
                      Anda · {msg.timestamp}
                    </span>
                  </div>
                );
              }

              if (msg.role === 'error') {
                return (
                  <div key={msg.id} className="flex flex-col items-start">
                    <div
                      role="alert"
                      className="max-w-[92%] bg-red-50 border border-red-200 text-red-900 rounded-xl px-3.5 py-2.5 text-xs leading-relaxed space-y-2"
                    >
                      <p className="font-semibold text-red-800">Gagal memuat balasan</p>
                      <p>{msg.content}</p>
                      {msg.retryPrompt && (
                        <div className="pt-1">
                          <button
                            type="button"
                            onClick={() => void sendMessage(msg.retryPrompt!)}
                            disabled={isSending}
                            className="px-2.5 py-1 text-xs font-semibold text-red-800 bg-white border border-red-200 hover:bg-red-100/60 rounded-md transition-colors cursor-pointer whitespace-nowrap"
                          >
                            Coba Lagi
                          </button>
                        </div>
                      )}
                    </div>
                    <span className="mt-1 font-mono-tabular text-[11px] text-slate-400">
                      {msg.timestamp}
                    </span>
                  </div>
                );
              }

              return (
                <div key={msg.id} className="flex flex-col items-start">
                  <div className="max-w-[88%] bg-slate-50 border border-slate-200 text-slate-800 rounded-xl rounded-bl-xs px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap break-words">
                    {msg.content}
                  </div>
                  <span className="mt-1 font-mono-tabular text-[11px] text-slate-400">
                    Asisten · {msg.timestamp}
                  </span>
                </div>
              );
            })}

            {showQuickPrompts && (
              <div className="pt-1 space-y-1.5">
                <p className="text-xs font-medium text-slate-500">Pertanyaan cepat</p>
                <div className="flex flex-col gap-1.5">
                  {QUICK_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void sendMessage(prompt)}
                      className="text-left px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-blue-50 hover:text-blue-800 border border-slate-200 hover:border-blue-200 rounded-lg transition-colors cursor-pointer"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {isSending && (
              <div className="flex items-start">
                <div className="inline-flex items-center gap-2 bg-slate-50 border border-slate-200 text-slate-600 rounded-xl px-3.5 py-2.5 text-xs font-medium">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-700" aria-hidden="true" />
                  <span>Asisten sedang mengetik...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Message Composer */}
          <form
            onSubmit={handleSubmit}
            className="p-3 border-t border-slate-200 bg-slate-50 flex items-end gap-2 shrink-0"
          >
            <label htmlFor="n8n-chat-input" className="sr-only">
              Tulis pesan untuk asisten
            </label>
            <textarea
              id="n8n-chat-input"
              ref={textareaRef}
              rows={1}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleTextareaKeyDown}
              disabled={isSending}
              placeholder="Tulis pertanyaan olahraga Anda..."
              className="flex-1 min-h-[42px] max-h-28 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 resize-none disabled:bg-slate-100"
            />
            <button
              type="submit"
              disabled={isSending || !inputValue.trim()}
              aria-label="Kirim pesan"
              className="h-[42px] px-3.5 inline-flex items-center justify-center gap-1.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 disabled:cursor-not-allowed rounded-lg transition-colors duration-150 shrink-0 cursor-pointer"
            >
              <SendHorizontal className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>
        </aside>
      )}
    </>
  );
}
