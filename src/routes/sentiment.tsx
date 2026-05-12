import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Sparkles } from "lucide-react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { GlassCard, SectionTitle } from "@/components/glass-card";
import { sentimentTrend } from "@/lib/mock-data";

export const Route = createFileRoute("/sentiment")({
  head: () => ({ meta: [{ title: "Sentiment Lab — Sentient.HR" }] }),
  component: SentimentLab,
});

const samples = [
  { ch: "#product-team", text: "Honestly the new sprint plan is overwhelming. Nobody seems to care about scope anymore." },
  { ch: "Survey · Eng", text: "I love the team and the mission. The tools are great and management has my back." },
  { ch: "Exit form", text: "I appreciated the opportunity but the lack of growth and constant pressure made it untenable." },
  { ch: "1:1 notes", text: "Feeling motivated this week — the new project is exciting and I see clear impact." },
];

function analyze(text: string) {
  const t = text.toLowerCase();
  const negWords = ["overwhelming", "untenable", "pressure", "lack", "no one", "nobody", "stress", "burnout", "tired", "frustrat"];
  const posWords = ["love", "great", "motivated", "exciting", "support", "appreciate", "happy", "impact", "energi"];
  const tox = ["hate", "stupid", "incompetent", "useless", "toxic"];
  const score = (arr: string[]) => arr.reduce((a, w) => a + (t.includes(w) ? 1 : 0), 0);
  const pos = score(posWords);
  const neg = score(negWords);
  const toxicity = score(tox) * 0.4;
  const sentiment = Math.max(-1, Math.min(1, (pos - neg) / 3));
  const motivation = Math.max(0, Math.min(1, 0.4 + pos * 0.2 - neg * 0.15));
  return {
    sentiment: +sentiment.toFixed(2),
    toxicity: +Math.min(toxicity, 1).toFixed(2),
    motivation: +motivation.toFixed(2),
  };
}

const tooltipStyle = {
  background: "oklch(0.18 0.04 265 / 0.95)",
  border: "1px solid oklch(1 0 0 / 0.08)",
  borderRadius: 8, fontSize: 12, color: "white",
};

function Pill({ label, value, color }: { label: string; value: number; color: string }) {
  const pct = Math.round(((value + 1) / 2) * 100);
  return (
    <div>
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-semibold tabular-nums">{value > 0 ? `+${value}` : value}</span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-card/60">
        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color, boxShadow: `0 0 10px ${color}` }} />
      </div>
    </div>
  );
}

function SentimentLab() {
  const [text, setText] = useState(samples[0].text);
  const result = useMemo(() => analyze(text), [text]);

  return (
    <div className="mx-auto max-w-[1500px] space-y-4">
      <div>
        <div className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">Sentiment Lab</div>
        <h1 className="mt-1 text-2xl font-semibold">NLP signal extraction</h1>
        <p className="text-sm text-muted-foreground">Score any internal message — feedback, surveys, comments — for sentiment, toxicity and motivation.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <GlassCard>
          <SectionTitle eyebrow="Analyzer" title="Input text" action={<Sparkles className="h-4 w-4 text-[color:var(--neon-violet)]" />} />
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={6}
            className="w-full resize-none rounded-lg border border-border/60 bg-card/40 p-3 text-sm outline-none focus:border-primary/60 focus:ring-2 focus:ring-primary/20" />
          <div className="mt-3 flex flex-wrap gap-2">
            {samples.map((s) => (
              <button key={s.ch} onClick={() => setText(s.text)}
                className="rounded-full border border-border/60 bg-card/40 px-2.5 py-1 text-[11px] text-muted-foreground hover:border-primary/40 hover:text-foreground">
                {s.ch}
              </button>
            ))}
          </div>
        </GlassCard>

        <GlassCard>
          <SectionTitle eyebrow="Result" title="Detected signals" />
          <div className="space-y-4">
            <Pill label="Sentiment" value={result.sentiment} color="var(--neon-cyan)" />
            <Pill label="Motivation" value={result.motivation} color="var(--neon-violet)" />
            <Pill label="Toxicity" value={result.toxicity} color="var(--danger)" />
          </div>
          <div className="mt-5 rounded-lg border border-border/60 bg-card/40 p-3 text-xs leading-relaxed text-muted-foreground">
            <span className="font-medium text-foreground">Copilot interpretation:</span>{" "}
            {result.sentiment > 0.3
              ? "Strongly positive — supportive language, motivation indicators present."
              : result.sentiment < -0.2
              ? "Negative tone detected. Consider proactive 1:1 follow-up and workload review."
              : "Neutral tone — monitor over time for drift."}
          </div>
        </GlassCard>
      </div>

      <GlassCard>
        <SectionTitle eyebrow="Org-wide" title="Sentiment timeline (30 days)" />
        <div className="h-72">
          <ResponsiveContainer>
            <AreaChart data={sentimentTrend} margin={{ left: -20, right: 8, top: 8, bottom: 0 }}>
              <defs>
                <linearGradient id="sg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="oklch(0.78 0.18 195)" stopOpacity={0.5} />
                  <stop offset="100%" stopColor="oklch(0.78 0.18 195)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="oklch(1 0 0 / 0.06)" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 10, fill: "oklch(0.7 0.03 255)" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: "oklch(0.7 0.03 255)" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Area dataKey="sentiment" stroke="oklch(0.78 0.18 195)" strokeWidth={2} fill="url(#sg)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>
    </div>
  );
}
