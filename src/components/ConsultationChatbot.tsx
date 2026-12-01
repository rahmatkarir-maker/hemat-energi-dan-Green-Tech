import { FormEvent, Fragment, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowDownRight,
  MessageSquare,
  RotateCcw,
  Send,
  X,
} from 'lucide-react';
import {
  PLN_TARIFFS,
  SOLAR_PACKAGES,
  SOLAR_REGIONS,
  formatRupiah,
} from '../data/campaignData';
import type { CalculatorState } from './EnergyCalculator';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
}

interface ConsultationChatbotProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  calculatorState: CalculatorState;
}

const QUICK_PROMPTS = [
  'Berapa kapasitas panel surya untuk tagihan saya?',
  'Apa beda PLTS On-Grid dan Hybrid baterai?',
  'Tips tercepat turunkan tagihan AC rumah?',
  'Apakah atap genteng aman dipasang panel surya?',
];

const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'model',
  text: 'Halo, saya konsultan energi SuryaLoka. Tanyakan seputar cara hemat listrik rumah, perbandingan lampu LED & smart home, atau estimasi instalasi panel surya atap Anda.',
};

function renderInlineFormatting(line: string) {
  const tokens = line.split(/(\*\*[^*]+\*\*|\*[^*\n]+\*)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[#0F1916]">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith('*') && token.endsWith('*') && token.length > 2) {
      return (
        <em key={idx} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    }
    return <Fragment key={idx}>{token}</Fragment>;
  });
}

function FormattedMessageText({ text, isUser }: { text: string; isUser: boolean }) {
  if (isUser) {
    return <p className="whitespace-pre-wrap leading-relaxed">{text}</p>;
  }

  const lines = text.split(/\r?\n/);
  return (
    <div className="space-y-1.5 leading-relaxed">
      {lines.map((rawLine, idx) => {
        const trimmed = rawLine.trim();
        if (!trimmed) {
          return <div key={idx} className="h-1" />;
        }

        const numberedMatch = trimmed.match(/^(\d+\.)\s+(.*)$/);
        if (numberedMatch) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-0.5">
              <span className="font-mono text-xs font-semibold text-[#0F6B4A] mt-0.5 shrink-0">
                {numberedMatch[1]}
              </span>
              <span>{renderInlineFormatting(numberedMatch[2])}</span>
            </div>
          );
        }

        const isBullet = trimmed.startsWith('- ') || trimmed.startsWith('* ');
        if (isBullet) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-0.5">
              <span
                className="mt-2 w-1.5 h-1.5 rounded-full bg-[#0F6B4A] shrink-0"
                aria-hidden="true"
              />
              <span>{renderInlineFormatting(trimmed.slice(2))}</span>
            </div>
          );
        }

        return <p key={idx}>{renderInlineFormatting(trimmed)}</p>;
      })}
    </div>
  );
}

export function ConsultationChatbot({
  isOpen,
  onOpenChange,
  calculatorState,
}: ConsultationChatbotProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);

  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  }, [isOpen]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const buildCalculatorContext = () => {
    const tariff =
      PLN_TARIFFS.find((t) => t.id === calculatorState.tariffId) ?? PLN_TARIFFS[2];
    const region =
      SOLAR_REGIONS.find((r) => r.id === calculatorState.regionId) ?? SOLAR_REGIONS[0];
    const solarPkg =
      SOLAR_PACKAGES.find((p) => p.id === calculatorState.solarPackageId) ??
      SOLAR_PACKAGES[2];

    return {
      tariffLabel: tariff.label,
      monthlyBill: calculatorState.monthlyBill,
      ledCount: calculatorState.ledCount,
      useSmartControl: calculatorState.useSmartControl,
      acUnits: calculatorState.acUnits,
      solarPackageLabel: solarPkg.label,
      regionLabel: region.label,
    };
  };

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isLoading) return;

    setErrorMsg(null);
    setLastFailedPrompt(null);
    setInputValue('');

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const historyToSend = [...messages.filter((m) => m.id !== 'welcome'), userMsg].map(
      ({ role, text }) => ({ role, text }),
    );

    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        credentials: 'same-origin',
        body: JSON.stringify({
          messages: historyToSend,
          calculatorContext: buildCalculatorContext(),
        }),
        signal: controller.signal,
      });

      const rawBody = await response.text();
      let parsedData: { reply?: string; error?: string } | null = null;

      try {
        parsedData = JSON.parse(rawBody) as { reply?: string; error?: string };
      } catch {
        parsedData = null;
      }

      if (!response.ok) {
        throw new Error(
          parsedData?.error ||
            `Layanan konsultasi sedang bermasalah (kode ${response.status}). Silakan coba lagi.`,
        );
      }

      const replyText = parsedData?.reply?.trim();
      if (!replyText) {
        throw new Error(
          'Server tidak mengembalikan balasan teks. Silakan coba kirim ulang pertanyaan Anda.',
        );
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `model-${Date.now()}`,
          role: 'model',
          text: replyText,
        },
      ]);
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') return;
      const msg =
        err instanceof Error
          ? err.message
          : 'Terjadi gangguan koneksi. Silakan coba lagi.';
      setErrorMsg(msg);
      setLastFailedPrompt(trimmed);
      setMessages((prev) => prev.filter((m) => m.id !== userMsg.id));
    } finally {
      setIsLoading(false);
      abortControllerRef.current = null;
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(inputValue);
  };

  const handleResetChat = () => {
    abortControllerRef.current?.abort();
    setIsLoading(false);
    setErrorMsg(null);
    setLastFailedPrompt(null);
    setMessages([WELCOME_MESSAGE]);
  };

  const handleJumpToSurvey = () => {
    onOpenChange(false);
    const el = document.getElementById('konsultasi');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const activeTariff =
    PLN_TARIFFS.find((t) => t.id === calculatorState.tariffId) ?? PLN_TARIFFS[2];

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 flex flex-col items-end">
      {isOpen && (
        <section
          aria-label="Chatbot Konsultasi Energi SuryaLoka"
          className="mb-3 w-[calc(100vw-2rem)] sm:w-[410px] h-[min(580px,78vh)] rounded-2xl bg-white border border-[#CFDAD4] shadow-xl flex flex-col overflow-hidden"
        >
          {/* Chat Header */}
          <div className="px-5 py-4 bg-[#0F1916] text-white flex items-center justify-between gap-3 shrink-0">
            <div className="min-w-0">
              <h2 className="font-display text-base font-semibold tracking-tight text-white truncate">
                Konsultan Energi SuryaLoka
              </h2>
              <p className="text-xs text-[#A3B8AE] truncate">
                Tanya hemat listrik, smart home &amp; PLTS atap
              </p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleResetChat}
                aria-label="Mulai ulang percakapan"
                title="Mulai ulang percakapan"
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-[#C5D5CD] hover:text-white hover:bg-white/10 transition-colors"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                aria-label="Tutup jendela chatbot"
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-[#C5D5CD] hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Active Calculator Context Bar */}
          <div className="px-5 py-2.5 bg-[#F2F6F4] border-b border-[#E2E8E5] flex items-center justify-between gap-2 text-[11px] text-[#4A5D56] shrink-0">
            <span className="truncate">
              Konteks simulasi: {activeTariff.label} ·{' '}
              <span className="font-mono tabular-nums text-[#0F1916]">
                {formatRupiah(calculatorState.monthlyBill)}/bln
              </span>
            </span>
            <button
              type="button"
              onClick={handleJumpToSurvey}
              className="inline-flex items-center gap-1 font-semibold text-[#0F6B4A] hover:underline whitespace-nowrap shrink-0"
            >
              Formulir Survei
              <ArrowDownRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          {/* Message Feed */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5 bg-[#F7F9F8]">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[86%] rounded-xl px-4 py-3 text-sm ${
                      isUser
                        ? 'bg-[#0F6B4A] text-white'
                        : 'bg-white border border-[#DCE4E0] text-[#1E2E28]'
                    }`}
                  >
                    <FormattedMessageText text={msg.text} isUser={isUser} />
                  </div>
                </div>
              );
            })}

            {isLoading && (
              <div className="flex justify-start">
                <div className="max-w-[86%] rounded-xl px-4 py-3 text-xs text-[#4A5D56] bg-white border border-[#DCE4E0]">
                  Menyusun rekomendasi teknis...
                </div>
              </div>
            )}

            {/* Quick Starter Prompts on first open */}
            {messages.length === 1 && !isLoading && (
              <div className="pt-2 space-y-2">
                <p className="text-xs font-medium text-[#5E716A] px-1">
                  Pertanyaan cepat:
                </p>
                <div className="flex flex-col gap-1.5">
                  {QUICK_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void sendMessage(prompt)}
                      className="text-left px-3.5 py-2.5 text-xs sm:text-sm text-[#0F1916] bg-white border border-[#DCE4E0] rounded-lg hover:border-[#0F6B4A] hover:bg-[#EFF6F2] transition-colors duration-150"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="p-3 rounded-lg bg-[#FEF3F2] border border-[#FECDCA] text-xs text-[#B42318] space-y-2"
              >
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{errorMsg}</span>
                </div>
                {lastFailedPrompt && (
                  <button
                    type="button"
                    onClick={() => void sendMessage(lastFailedPrompt)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white border border-[#FECDCA] text-[#B42318] font-semibold hover:bg-[#FEE4E2] transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    Kirim Ulang
                  </button>
                )}
              </div>
            )}

            <div ref={scrollEndRef} />
          </div>

          {/* Composer */}
          <form
            onSubmit={handleSubmit}
            className="p-3 bg-white border-t border-[#E2E8E5] flex items-center gap-2 shrink-0"
          >
            <label htmlFor="chatbot-input" className="sr-only">
              Tulis pertanyaan konsultasi energi Anda
            </label>
            <input
              ref={inputRef}
              id="chatbot-input"
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              disabled={isLoading}
              placeholder="Tulis pertanyaan Anda..."
              className="flex-1 min-w-0 rounded-lg border border-[#CFDAD4] bg-[#F7F9F8] px-3.5 py-2.5 text-sm text-[#0F1916] placeholder:text-[#7B8E85] focus:bg-white focus:border-[#0F6B4A] focus:outline-none disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={isLoading || !inputValue.trim()}
              aria-label="Kirim pesan"
              className="w-11 h-11 inline-flex items-center justify-center rounded-lg bg-[#0F6B4A] text-white hover:bg-[#0B5339] disabled:bg-[#A6BCB2] disabled:cursor-not-allowed transition-colors shrink-0"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>
        </section>
      )}

      {/* Compact Floating Launcher Button */}
      <button
        type="button"
        onClick={() => onOpenChange(!isOpen)}
        aria-expanded={isOpen}
        aria-label={isOpen ? 'Tutup chatbot konsultasi' : 'Buka chatbot konsultasi'}
        className="inline-flex items-center gap-2.5 h-12 px-5 rounded-full bg-[#0F1916] text-white text-sm font-semibold shadow-lg border border-white/15 hover:bg-[#0F6B4A] transition-colors duration-150 whitespace-nowrap shrink-0"
      >
        {isOpen ? (
          <>
            <X className="w-4 h-4" aria-hidden="true" />
            <span>Tutup Chat</span>
          </>
        ) : (
          <>
            <MessageSquare className="w-4 h-4" aria-hidden="true" />
            <span>Tanya Konsultan</span>
          </>
        )}
      </button>
    </div>
  );
}
