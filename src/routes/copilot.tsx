import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Send, Sparkles } from "lucide-react";
import { GlassCard } from "@/components/glass-card";
import { motion } from "framer-motion";

export const Route = createFileRoute("/copilot")({
  head: () => ({ meta: [{ title: "HR Copilot — Sentient.HR" }] }),
  component: Copilot,
});

type Msg = { role: "user" | "assistant"; content: string };

const seed: Msg[] = [
  { role: "assistant", content: "Hi Aiko — I've reviewed today's signals. Net sentiment is +0.12, but Sales is trending down for the 3rd day. 5 employees are in the critical risk band. Want me to draft an intervention plan?" },
];

const canned: Record<string, string> = {
  "intervention": "Recommended 3-step plan for Sales team:\n\n1. **Workload audit** — pull last 14d of task completion vs assigned. 4 reps are >120% of capacity.\n2. **Targeted 1:1s** — 5 employees flagged. I've prepared talking points based on their sentiment patterns.\n3. **Quick-win recognition** — public shoutouts for the 2 reps showing rebound signals. Estimated burnout reduction: −8 pts in 2 weeks.",
  "risk": "Top 3 resignation risks right now:\n\n• **Marcus Reed** (Engineering) — 87 intent score. Drivers: workload (+22%), peer turnover, declining sentiment over 4 weeks.\n• **Priya Rao** (Sales) — 81 intent score. Drivers: missed quota, low recognition signals.\n• **Owen Brooks** (Product) — 78 intent score. Drivers: stalled growth conversations, reduced collaboration.",
  "report": "Weekly executive brief (draft):\n\n— **Workforce health: stable**, with 2 hot spots.\n— **Engagement** trending +1.4%, led by Engineering and Design.\n— **Burnout** elevated in Sales (78) and Support (71).\n— **Predicted 90-day churn**: 7.4% (+0.8 vs last cycle).\n— **Recommendation**: focus-mode policy in Engineering, workload audit in Sales.",
};

function answer(q: string) {
  const t = q.toLowerCase();
  if (t.includes("interven") || t.includes("plan")) return canned.intervention;
  if (t.includes("risk") || t.includes("resign") || t.includes("leave")) return canned.risk;
  if (t.includes("report") || t.includes("summar") || t.includes("brief")) return canned.report;
  return "I'd recommend looking at this from three angles: (1) the latest behavioral signals, (2) sentiment drift over the past 14 days, and (3) cross-team peer dynamics. Tell me which dimension you'd like me to expand on, or ask for an intervention plan, a risk list, or a weekly report.";
}

const suggestions = [
  "Show top resignation risks this week",
  "Draft an intervention plan for Sales",
  "Summarize this week's report",
  "Which department has highest burnout?",
];

function Copilot() {
  const [messages, setMessages] = useState<Msg[]>(seed);
  const [input, setInput] = useState("");

  const send = (q: string) => {
    if (!q.trim()) return;
    const next: Msg[] = [...messages, { role: "user", content: q }];
    setMessages(next);
    setInput("");
    setTimeout(() => {
      setMessages([...next, { role: "assistant", content: answer(q) }]);
    }, 450);
  };

  return (
    <div className="mx-auto flex h-[calc(100vh-7rem)] max-w-4xl flex-col">
      <div className="mb-4 flex items-center gap-3">
        <div className="grid h-10 w-10 place-items-center rounded-lg bg-gradient-to-br from-primary to-accent glow-violet">
          <Sparkles className="h-5 w-5 text-primary-foreground" />
        </div>
        <div>
          <h1 className="text-xl font-semibold">HR Copilot</h1>
          <p className="text-xs text-muted-foreground">Predictive insights · intervention planning · executive summaries</p>
        </div>
      </div>

      <GlassCard className="flex flex-1 flex-col overflow-hidden p-0">
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {messages.map((m, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
              className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[80%] whitespace-pre-line rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                m.role === "user"
                  ? "bg-gradient-to-br from-primary to-accent text-primary-foreground"
                  : "border border-border/60 bg-card/60 text-foreground"
              }`}>
                {m.content}
              </div>
            </motion.div>
          ))}
        </div>
        <div className="border-t border-border/60 p-4">
          <div className="mb-2 flex flex-wrap gap-1.5">
            {suggestions.map((s) => (
              <button key={s} onClick={() => send(s)}
                className="rounded-full border border-border/60 bg-card/40 px-2.5 py-1 text-[11px] text-muted-foreground hover:border-primary/40 hover:text-foreground">
                {s}
              </button>
            ))}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); send(input); }}
            className="flex items-center gap-2 rounded-xl border border-border/60 bg-card/40 px-3 py-2 focus-within:border-primary/60">
            <input value={input} onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about risks, plans, or run a report…"
              className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
            <button type="submit" className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-primary to-accent text-primary-foreground glow-cyan">
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </GlassCard>
    </div>
  );
}
