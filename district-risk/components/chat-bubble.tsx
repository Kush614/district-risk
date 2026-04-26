"use client";
import { useEffect, useId, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MessageCircle,
  X,
  Send,
  Sparkles,
  Loader2,
  Volume2,
  VolumeX,
  Trash2,
} from "lucide-react";
import { LANGS, type Lang } from "@/lib/i18n";
import { useLang } from "@/lib/lang-context";
import { voice } from "@/lib/voice";

type ChatMessage = { role: "user" | "assistant"; content: string };

const PINNED: Record<Lang, { label: string; question: string }[]> = {
  en: [
    { label: "What's a Readiness Score?", question: "What is an Insurance Readiness Score and how is mine calculated?" },
    { label: "How can I lower my premium?", question: "What are the top 3 things I can do this month to lower my premium?" },
    { label: "Do I need cyber coverage?", question: "I run a bagel shop with a Square POS — do I really need cyber insurance?" },
    { label: "Coverage gap basics", question: "What are the most common coverage gaps for an Oakland retail SMB?" },
    { label: "Renewal checklist", question: "My policy renews in 60 days. What documents should I gather now?" },
    { label: "GL vs BPP?", question: "Plain English: what's the difference between General Liability and Business Personal Property coverage?" },
  ],
  es: [
    { label: "¿Qué es el Readiness Score?", question: "¿Qué es el Insurance Readiness Score y cómo se calcula el mío?" },
    { label: "¿Cómo bajar mi prima?", question: "¿Cuáles son las 3 cosas más importantes que puedo hacer este mes para bajar mi prima?" },
    { label: "¿Necesito cobertura cibernética?", question: "Tengo una panadería con POS de Square — ¿realmente necesito seguro cibernético?" },
    { label: "Brechas de cobertura", question: "¿Cuáles son las brechas de cobertura más comunes para un comercio pequeño en Oakland?" },
    { label: "Lista de renovación", question: "Mi póliza se renueva en 60 días. ¿Qué documentos debo reunir ahora?" },
    { label: "GL vs BPP", question: "En español sencillo: ¿cuál es la diferencia entre Responsabilidad Civil y Bienes Personales del Negocio?" },
  ],
  zh: [
    { label: "什么是准备度评分？", question: "什么是保险准备度评分（Insurance Readiness Score）？我的分数是如何计算的？" },
    { label: "如何降低保费？", question: "本月我可以做哪三件最重要的事情来降低我的保费？" },
    { label: "我需要网络保险吗？", question: "我经营一家百吉饼店，使用 Square 收银系统——我真的需要网络保险吗？" },
    { label: "常见保障缺口", question: "奥克兰小型零售商最常见的保险保障缺口有哪些？" },
    { label: "续保清单", question: "我的保单60天后续保。我现在应该准备哪些文件？" },
    { label: "GL 与 BPP 的区别", question: "用简单的中文：一般责任险（GL）和商业财产险（BPP）有什么区别？" },
  ],
  vi: [
    { label: "Readiness Score là gì?", question: "Insurance Readiness Score là gì và điểm số của tôi được tính như thế nào?" },
    { label: "Làm sao giảm phí bảo hiểm?", question: "3 việc quan trọng nhất tôi có thể làm trong tháng này để giảm phí bảo hiểm là gì?" },
    { label: "Có cần bảo hiểm mạng?", question: "Tôi mở tiệm bánh bagel với máy POS Square — tôi có thực sự cần bảo hiểm an ninh mạng không?" },
    { label: "Lỗ hổng bảo hiểm", question: "Những lỗ hổng bảo hiểm phổ biến nhất cho doanh nghiệp bán lẻ nhỏ ở Oakland là gì?" },
    { label: "Danh sách gia hạn", question: "Hợp đồng của tôi sẽ gia hạn trong 60 ngày. Tôi nên chuẩn bị những giấy tờ gì ngay bây giờ?" },
    { label: "GL và BPP", question: "Bằng tiếng Việt đơn giản: sự khác biệt giữa General Liability và Business Personal Property là gì?" },
  ],
};

const COPY: Record<Lang, { title: string; subtitle: string; placeholder: string; greeting: string; pinned: string; voice: string; clear: string }> = {
  en: { title: "Ask District Risk", subtitle: "Insurance, in plain English.", placeholder: "Ask anything about your policy or score…", greeting: "Hi! I'm the District Risk assistant. Pick a starter or ask anything.", pinned: "Quick starters", voice: "Voice replies", clear: "Clear chat" },
  es: { title: "Pregunta a District Risk", subtitle: "Seguros, en español sencillo.", placeholder: "Pregunta cualquier cosa sobre tu póliza o puntaje…", greeting: "¡Hola! Soy el asistente de District Risk. Elige una pregunta o escribe la tuya.", pinned: "Preguntas rápidas", voice: "Respuestas por voz", clear: "Borrar" },
  zh: { title: "向 District Risk 提问", subtitle: "用简单中文聊保险。", placeholder: "关于您的保单或评分，请问任何问题……", greeting: "您好！我是 District Risk 助理。请选择一个问题或直接提问。", pinned: "快速提问", voice: "语音回复", clear: "清除" },
  vi: { title: "Hỏi District Risk", subtitle: "Bảo hiểm, bằng tiếng Việt dễ hiểu.", placeholder: "Hỏi bất cứ điều gì về hợp đồng hoặc điểm số của bạn…", greeting: "Xin chào! Tôi là trợ lý District Risk. Chọn một câu hỏi hoặc hỏi bất cứ điều gì.", pinned: "Câu hỏi nhanh", voice: "Trả lời bằng giọng nói", clear: "Xóa" },
};

export function ChatBubble() {
  const [open, setOpen] = useState(false);
  const { lang, setLang } = useLang();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [voiceOn, setVoiceOn] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const chatVoiceId = useId();

  const copy = COPY[lang];

  // Auto-scroll on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, streaming]);

  // Stop any chat-owned audio when the panel closes or unmounts
  useEffect(() => {
    if (!open) {
      // If chat's audio is currently active, stop it
      voice.stop();
    }
  }, [open]);

  const speak = async (text: string) => {
    if (!voiceOn || !text) return;
    try {
      await voice.play(chatVoiceId, text, lang);
    } catch {
      /* ignore */
    }
  };

  const send = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || streaming) return;

    const next: ChatMessage[] = [...messages, { role: "user", content: trimmed }];
    setMessages(next);
    setInput("");
    setStreaming(true);

    // Add empty assistant message we'll fill in via streaming
    setMessages((m) => [...m, { role: "assistant", content: "" }]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: next, lang }),
      });
      if (!res.ok || !res.body) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error ?? `chat ${res.status}`);
      }

      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let acc = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = dec.decode(value, { stream: true });
        acc += chunk;
        setMessages((m) => {
          const copy = [...m];
          copy[copy.length - 1] = { role: "assistant", content: acc };
          return copy;
        });
      }
      void speak(acc);
    } catch (err) {
      setMessages((m) => {
        const copy = [...m];
        copy[copy.length - 1] = {
          role: "assistant",
          content: `⚠ ${err instanceof Error ? err.message : "chat failed"}`,
        };
        return copy;
      });
    } finally {
      setStreaming(false);
    }
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void send(input);
  };

  const clear = () => {
    if (streaming) return;
    setMessages([]);
    voice.stop();
  };

  return (
    <>
      {/* Floating bubble */}
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close assistant" : "Open assistant"}
        className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 to-emerald-400 text-[#050810] shadow-2xl shadow-cyan-500/30 ring-1 ring-cyan-300/40 transition hover:scale-105"
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
        {!open && messages.length === 0 && (
          <span className="absolute -top-1 -right-1 flex h-3 w-3">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75" />
            <span className="relative inline-flex h-3 w-3 rounded-full bg-rose-500" />
          </span>
        )}
      </button>

      {/* Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-24 right-6 z-50 flex h-[600px] max-h-[80vh] w-[400px] max-w-[calc(100vw-3rem)] flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#070b16]/95 shadow-2xl shadow-black/60 backdrop-blur-xl"
          >
            {/* Header */}
            <div className="border-b border-white/5 bg-gradient-to-r from-cyan-500/10 to-emerald-500/5 px-4 py-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400 to-emerald-400">
                    <Sparkles className="h-3.5 w-3.5 text-[#050810]" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold">{copy.title}</div>
                    <div className="text-[10px] text-white/45">{copy.subtitle}</div>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      setVoiceOn((v) => {
                        if (v) voice.stop(); // turning off → stop any playback now
                        return !v;
                      });
                    }}
                    title={copy.voice}
                    className={`rounded-md p-1.5 ${voiceOn ? "bg-cyan-400/15 text-cyan-200" : "text-white/40 hover:bg-white/[0.04]"}`}
                  >
                    {voiceOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                  </button>
                  {messages.length > 0 && (
                    <button
                      onClick={clear}
                      title={copy.clear}
                      className="rounded-md p-1.5 text-white/40 hover:bg-white/[0.04] hover:text-white"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
              {/* Lang chip strip */}
              <div className="mt-2 flex gap-1">
                {LANGS.map((l) => (
                  <button
                    key={l.code}
                    onClick={() => setLang(l.code)}
                    className={`rounded-full px-2 py-0.5 text-[10px] font-medium transition ${
                      lang === l.code
                        ? "bg-cyan-400/20 text-cyan-100 ring-1 ring-cyan-400/40"
                        : "text-white/45 hover:bg-white/[0.04] hover:text-white"
                    }`}
                  >
                    {l.native}
                  </button>
                ))}
              </div>
            </div>

            {/* Body */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4">
              {/* Greeting when empty */}
              {messages.length === 0 && (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-cyan-400/20 bg-cyan-500/[0.06] p-3 text-sm text-white/85">
                    <Sparkles className="mr-1.5 inline h-3.5 w-3.5 text-cyan-300" />
                    {copy.greeting}
                  </div>
                  <div>
                    <div className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-white/40">
                      {copy.pinned}
                    </div>
                    <div className="space-y-1.5">
                      {PINNED[lang].map((p) => (
                        <button
                          key={p.label}
                          onClick={() => send(p.question)}
                          className="w-full rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2 text-left text-xs text-white/80 transition hover:border-cyan-400/30 hover:bg-white/[0.05]"
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Messages */}
              <div className="space-y-3">
                {messages.map((m, i) => (
                  <div
                    key={i}
                    className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${
                        m.role === "user"
                          ? "bg-gradient-to-br from-cyan-400 to-emerald-400 text-[#050810]"
                          : "border border-white/5 bg-white/[0.04] text-white/90"
                      }`}
                    >
                      {m.content || (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      )}
                      {streaming && i === messages.length - 1 && m.content && (
                        <span className="ml-0.5 inline-block h-3 w-1.5 animate-pulse bg-cyan-300 align-middle" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Input */}
            <form
              onSubmit={onSubmit}
              className="border-t border-white/5 bg-black/20 p-3"
            >
              <div className="flex items-end gap-2">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      void send(input);
                    }
                  }}
                  placeholder={copy.placeholder}
                  rows={1}
                  className="flex-1 resize-none rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-white placeholder:text-white/35 focus:border-cyan-400/40 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || streaming}
                  className="flex h-9 w-9 flex-none items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400 to-emerald-400 text-[#050810] transition hover:brightness-110 disabled:opacity-30"
                >
                  {streaming ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
