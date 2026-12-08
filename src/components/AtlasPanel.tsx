import React from "react";
import { BookOpen, Bot, Send, X } from "lucide-react";
import type {
  AtlasMessage,
  EnvironmentalState,
  Expedition,
  InventoryItem,
  Scenario,
  VitalSigns,
} from "../types/game";
import {
  generateLocalPhysiologyHint,
  getActiveSystemicWarnings,
} from "../engine/physiology";

interface AtlasPanelProps {
  isOpen: boolean;
  onClose: () => void;
  expedition: Expedition;
  scenario: Scenario;
  vitals: VitalSigns;
  environment: EnvironmentalState;
  inventory: InventoryItem[];
  lastOutcome?: {
    choiceLabel: string;
    mechanismSummary: string;
  };
}

export const AtlasPanel: React.FC<AtlasPanelProps> = ({
  isOpen,
  onClose,
  expedition,
  scenario,
  vitals,
  environment,
  inventory,
  lastOutcome,
}) => {
  const [messages, setMessages] = React.useState<AtlasMessage[]>([
    {
      id: "atlas_welcome",
      role: "atlas",
      source: "local-manual",
      content:
        "I am ATLAS, your physiological expedition guide. I analyze your live telemetry to help you reason through organ-system trade-offs—without spoiling the answer. Ask a physiology question or request a vitals assessment.",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [input, setInput] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const [atlasOnline, setAtlasOnline] = React.useState<boolean | null>(null);
  const scrollRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (!isOpen) return;
    fetch("/api/health")
      .then(async (r) => {
        const contentType = r.headers.get("content-type") || "";
        if (!r.ok || !contentType.includes("application/json")) {
          return { atlasAvailable: false };
        }
        return r.json();
      })
      .then((d) => setAtlasOnline(Boolean(d?.atlasAvailable)))
      .catch(() => setAtlasOnline(false));
  }, [isOpen]);

  React.useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  if (!isOpen) return null;

  const appendMessage = (msg: Omit<AtlasMessage, "id" | "timestamp">) => {
    setMessages((prev) => [
      ...prev,
      {
        ...msg,
        id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    ]);
  };

  const queryAtlas = async (mode: "hint" | "explain" | "ask", question?: string) => {
    if (isLoading) return;
    const promptLabel =
      mode === "hint"
        ? "Analyze my current vitals and give a physiological hint."
        : mode === "explain"
        ? "Explain the deeper physiological mechanisms of my last decision."
        : question || "";

    if (!promptLabel.trim()) return;

    appendMessage({ role: "user", content: promptLabel });
    setIsLoading(true);

    try {
      const envRecord: Record<string, string | number> = {};
      for (const [k, v] of Object.entries(environment)) {
        if (typeof v === "number" || typeof v === "string") {
          envRecord[k] = v;
        }
      }

      const res = await fetch("/api/atlas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          expeditionTitle: expedition.title,
          scenarioTitle: scenario.title,
          scenarioDescription: scenario.narrative,
          optionSummaries: scenario.options.map((o) => o.label),
          vitals,
          environment: envRecord,
          warnings: getActiveSystemicWarnings(vitals, environment),
          inventory: inventory
            .filter((i) => i.quantity > 0)
            .map((i) => ({ name: i.name, quantity: i.quantity })),
          lastOutcome,
          userQuestion: question,
        }),
      });

      const contentType = res.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        const localHint = generateLocalPhysiologyHint(vitals, environment, expedition.id);
        appendMessage({
          role: "atlas",
          source: "local-manual",
          content: localHint,
        });
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        appendMessage({
          role: "system",
          source: "error",
          content:
            data.error ||
            "Unable to reach live ATLAS AI service. You can use the Built-in Field Manual Hint button below.",
        });
      } else {
        appendMessage({
          role: "atlas",
          source: "gemini",
          content: data.reply,
        });
      }
    } catch {
      appendMessage({
        role: "system",
        source: "error",
        content:
          "Network error contacting ATLAS AI endpoint. Use the Built-in Field Manual Hint below for offline physiological analysis.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleUseBuiltInHint = () => {
    const localHint = generateLocalPhysiologyHint(vitals, environment, expedition.id);
    appendMessage({
      role: "atlas",
      source: "local-manual",
      content: localHint,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;
    setInput("");
    queryAtlas("ask", trimmed);
  };

  return (
    <div
      role="dialog"
      aria-label="ATLAS Physiological Expedition Guide"
      className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-white/15 bg-[#0A0F18]/95 backdrop-blur-xl shadow-2xl"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <Bot className="h-5 w-5 text-cyan-400" />
          <div>
            <h2 className="font-display text-xl font-bold tracking-wide text-white leading-none">
              ATLAS Guide
            </h2>
            <p className="mt-1 text-[11px] font-mono text-slate-400">
              {atlasOnline === true
                ? "AI Telemetry Analysis Connected"
                : atlasOnline === false
                ? "Offline Mode · Built-in Manual Ready"
                : "Checking connection..."}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close ATLAS guide"
          className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white transition-colors"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Quick Physiological Actions */}
      <div className="border-b border-white/10 px-5 py-3 flex flex-wrap gap-2">
        <button
          type="button"
          disabled={isLoading}
          onClick={() => queryAtlas("hint")}
          className="rounded-lg border border-cyan-400/35 bg-cyan-500/10 px-3 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-500/20 disabled:opacity-50 transition-colors"
        >
          Analyze Vitals (AI Hint)
        </button>
        {lastOutcome && (
          <button
            type="button"
            disabled={isLoading}
            onClick={() => queryAtlas("explain")}
            className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10 disabled:opacity-50 transition-colors"
          >
            Explain Last Shift
          </button>
        )}
        <button
          type="button"
          onClick={handleUseBuiltInHint}
          className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/30 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-200 hover:bg-amber-500/20 transition-colors"
        >
          <BookOpen className="h-3.5 w-3.5" />
          <span>Field Manual Hint</span>
        </button>
      </div>

      {/* Chat Transcript */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`rounded-xl p-3.5 text-sm leading-relaxed ${
              m.role === "user"
                ? "ml-8 bg-cyan-500/15 border border-cyan-400/25 text-slate-100"
                : m.source === "error"
                ? "bg-rose-500/10 border border-rose-400/30 text-rose-200"
                : "mr-4 bg-white/5 border border-white/10 text-slate-200"
            }`}
          >
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-1.5">
              <span>
                {m.role === "user"
                  ? "Explorer"
                  : m.source === "gemini"
                  ? "ATLAS · Gemini Physiology"
                  : m.source === "error"
                  ? "ATLAS · Connection Notice"
                  : "ATLAS · Built-in Field Manual"}
              </span>
              <span>{m.timestamp}</span>
            </div>
            <p className="whitespace-pre-line">{m.content}</p>
          </div>
        ))}
        {isLoading && (
          <div className="mr-4 rounded-xl border border-white/10 bg-white/5 p-3.5 text-xs font-mono text-cyan-300">
            Analyzing physiological telemetry...
          </div>
        )}
      </div>

      {/* Input Form */}
      <form
        onSubmit={handleSubmit}
        className="border-t border-white/10 bg-[#070A0F] p-4 flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about Bohr shift, preload, shivering..."
          className="flex-1 rounded-lg border border-white/15 bg-[#0D131F] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
        />
        <button
          type="submit"
          disabled={isLoading || !input.trim()}
          aria-label="Send question to ATLAS"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-500 text-slate-950 hover:bg-cyan-400 disabled:opacity-40 transition-colors"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
};
