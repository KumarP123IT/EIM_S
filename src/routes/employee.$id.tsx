import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Sparkles, Flame, Heart, MessageSquareText, Clock, TrendingUp, AlertTriangle } from "lucide-react";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Legend, Line, LineChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { motion } from "framer-motion";
import { GlassCard, SectionTitle } from "@/components/glass-card";
import { useLiveEmployee, employeeTimeline, attendancePattern, explainability } from "@/lib/live-store";

export const Route = createFileRoute("/employee/$id")({
  head: ({ params }) => ({ meta: [{ title: `${params.id} — Employee Profile · Sentient.HR` }] }),
  component: EmployeeProfile,
});

const tooltipStyle = {
  background: "oklch(0.18 0.04 265 / 0.95)",
  border: "1px solid oklch(1 0 0 / 0.08)",
  borderRadius: 8,
  fontSize: 12,
  color: "white",
};

function Stat({ icon: Icon, label, value, tone }: { icon: typeof Flame; label: string; value: string | number; tone: string }) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-border/60 bg-card/40 p-3">
      <div className={`grid h-9 w-9 place-items-center rounded-lg bg-card/60 ${tone}`}>
        <Icon className="h-4 w-4" />
      </div>
      <div>
        <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">{label}</div>
        <div className="text-lg font-semibold tabular-nums">{value}</div>
      </div>
    </div>
  );
}

function EmployeeProfile() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const e = useLiveEmployee(id);

  if (!e) {
    return (
      <div className="mx-auto max-w-2xl py-20 text-center">
        <div className="text-sm text-muted-foreground">Employee not found.</div>
        <Link to="/workforce" className="mt-4 inline-block text-sm text-[color:var(--neon-cyan)]">Back to workforce</Link>
      </div>
    );
  }

  const timeline = employeeTimeline(e.id);
  const attendance = attendancePattern(e.id);
  const factors = explainability(e);
  const overall = Math.max(e.burnout, e.resignationRisk);

  const recommendations = [
    { title: "Schedule 1:1 with manager this week", impact: "Reduces resignation intent by ~14%", tone: "violet" },
    { title: "Enroll in 'Focus Mode' (no meetings Wed)", impact: "Projected -11% burnout in 14 days", tone: "cyan" },
    { title: "Offer mentorship slot in growth track", impact: "Boosts engagement by ~9%", tone: "success" },
  ];

  return (
    <div className="mx-auto max-w-[1500px] space-y-5">
      <button onClick={() => navigate({ to: "/workforce" })}
        className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to workforce
      </button>

      {/* Hero */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl border border-border/60 glass-strong p-6 grid-bg">
        <div className="absolute inset-0 -z-10 opacity-60"
          style={{ background: "radial-gradient(500px at 0% 0%, oklch(0.7 0.24 295 / 0.25), transparent), radial-gradient(500px at 100% 100%, oklch(0.78 0.18 195 / 0.22), transparent)" }} />
        <div className="flex flex-wrap items-center gap-5">
          <div className="relative">
            <div className="grid h-20 w-20 place-items-center rounded-2xl bg-gradient-to-br from-primary to-accent text-2xl font-bold text-primary-foreground glow-cyan">
              {e.avatar}
            </div>
            <span className={`absolute -bottom-1 -right-1 h-4 w-4 rounded-full border-2 border-background ${e.status === "online" ? "bg-[color:var(--success)]" : e.status === "away" ? "bg-[color:var(--warning)]" : "bg-muted-foreground"}`} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
              <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
              {e.id} · live profile
            </div>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight">{e.name}</h1>
            <div className="mt-1 text-sm text-muted-foreground">{e.role} · {e.department} · last active {e.lastActive}</div>
          </div>
          <div className="flex flex-col items-end gap-1">
            <div className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">Composite risk</div>
            <div className={`text-4xl font-bold tabular-nums ${overall >= 70 ? "text-[color:var(--danger)]" : overall >= 40 ? "text-[color:var(--warning)]" : "text-[color:var(--success)]"}`}>
              {overall}
            </div>
            <span className={`rounded-full border px-2 py-0.5 text-[10px] uppercase tracking-wider ${e.risk === "critical" ? "border-[color:var(--danger)]/40 bg-[color:var(--danger)]/10 text-[color:var(--danger)]" : e.risk === "high" ? "border-accent/40 bg-accent/10 text-[color:var(--neon-violet)]" : e.risk === "medium" ? "border-[color:var(--warning)]/40 bg-[color:var(--warning)]/10 text-[color:var(--warning)]" : "border-[color:var(--success)]/40 bg-[color:var(--success)]/10 text-[color:var(--success)]"}`}>
              {e.risk}
            </span>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-5">
          <Stat icon={Flame} label="Burnout" value={e.burnout} tone="text-[color:var(--danger)]" />
          <Stat icon={Heart} label="Engagement" value={`${e.engagement}%`} tone="text-[color:var(--neon-violet)]" />
          <Stat icon={TrendingUp} label="Productivity" value={e.productivity} tone="text-[color:var(--neon-cyan)]" />
          <Stat icon={MessageSquareText} label="Sentiment" value={e.sentiment > 0 ? `+${e.sentiment}` : e.sentiment} tone="text-[color:var(--success)]" />
          <Stat icon={AlertTriangle} label="Resign intent" value={e.resignationRisk} tone="text-[color:var(--warning)]" />
        </div>
      </motion.div>

      {/* Explainability + Recommendations */}
      <div className="grid gap-4 lg:grid-cols-3">
        <GlassCard className="lg:col-span-2">
          <SectionTitle eyebrow="Model explainability" title={`Why is composite risk ${overall}?`}
            action={<div className="rounded-full border border-accent/40 bg-accent/10 px-2 py-0.5 text-[10px] text-[color:var(--neon-violet)]">SHAP · v3.2</div>} />
          <div className="space-y-3">
            {factors.map((f, i) => (
              <motion.div key={f.label} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                className="rounded-lg border border-border/60 bg-card/40 p-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-sm font-medium">{f.label}</div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-muted-foreground">{f.trend}</span>
                    <span className="rounded bg-primary/15 px-2 py-0.5 font-semibold text-[color:var(--neon-cyan)]">+{f.contribution}%</span>
                  </div>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-card/60">
                  <motion.div initial={{ width: 0 }} animate={{ width: `${f.contribution}%` }} transition={{ duration: 0.7 }}
                    className="h-full rounded-full bg-gradient-to-r from-primary to-accent" style={{ boxShadow: "0 0 10px oklch(0.78 0.18 195 / 0.6)" }} />
                </div>
                <div className="mt-1.5 text-[11px] text-muted-foreground">{f.detail}</div>
              </motion.div>
            ))}
          </div>
        </GlassCard>

        <GlassCard>
          <SectionTitle eyebrow="Copilot" title="AI recommendations"
            action={<Sparkles className="h-4 w-4 text-[color:var(--neon-violet)]" />} />
          <div className="space-y-3">
            {recommendations.map((r, i) => (
              <div key={i} className="rounded-lg border border-border/60 bg-gradient-to-br from-card/60 to-card/30 p-3">
                <div className="text-sm font-medium">{r.title}</div>
                <div className="mt-1 text-[11px] text-[color:var(--neon-cyan)]">{r.impact}</div>
                <div className="mt-2 flex gap-1.5">
                  <button className="rounded-md border border-primary/40 bg-primary/10 px-2 py-1 text-[10px] text-[color:var(--neon-cyan)]">Apply</button>
                  <button className="rounded-md border border-border/60 px-2 py-1 text-[10px] text-muted-foreground">Snooze</button>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* Timelines */}
      <div className="grid gap-4 lg:grid-cols-2">
        <GlassCard>
          <SectionTitle eyebrow="30-day stream" title="Burnout timeline" />
          <div className="h-60">
            <ResponsiveContainer>
              <AreaChart data={timeline} margin={{ left: -20, right: 8, top: 8, bottom: 0 }}>
                <defs>
                  <linearGradient id="bo" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="oklch(0.68 0.24 22)" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="oklch(0.68 0.24 22)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="oklch(1 0 0 / 0.06)" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 10, fill: "oklch(0.7 0.03 255)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "oklch(0.7 0.03 255)" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area dataKey="burnout" stroke="oklch(0.68 0.24 22)" strokeWidth={2} fill="url(#bo)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard>
          <SectionTitle eyebrow="30-day stream" title="Sentiment history" />
          <div className="h-60">
            <ResponsiveContainer>
              <LineChart data={timeline} margin={{ left: -20, right: 8, top: 8, bottom: 0 }}>
                <CartesianGrid stroke="oklch(1 0 0 / 0.06)" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 10, fill: "oklch(0.7 0.03 255)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "oklch(0.7 0.03 255)" }} axisLine={false} tickLine={false} domain={[-1, 1]} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line dataKey="sentiment" stroke="oklch(0.78 0.18 195)" strokeWidth={2} dot={false} type="monotone" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard>
          <SectionTitle eyebrow="Workload" title="Productivity vs overtime" />
          <div className="h-60">
            <ResponsiveContainer>
              <BarChart data={timeline} margin={{ left: -20, right: 8, top: 8, bottom: 0 }}>
                <CartesianGrid stroke="oklch(1 0 0 / 0.06)" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 10, fill: "oklch(0.7 0.03 255)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "oklch(0.7 0.03 255)" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="overtime" fill="oklch(0.82 0.17 80)" radius={[3, 3, 0, 0]} />
                <Line dataKey="productivity" stroke="oklch(0.7 0.24 295)" strokeWidth={2} dot={false} type="monotone" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard>
          <SectionTitle eyebrow="Pattern" title="Attendance heat (4 weeks)"
            action={<div className="text-[10px] text-muted-foreground"><Clock className="mr-1 inline h-3 w-3" />hours/day</div>} />
          <div className="space-y-2">
            {[0, 1, 2, 3].map((w) => (
              <div key={w} className="flex items-center gap-2">
                <div className="w-8 text-[10px] uppercase tracking-wider text-muted-foreground">W{w + 1}</div>
                {attendance.slice(w * 5, w * 5 + 5).map((d, i) => {
                  const intensity = Math.min(1, d.hours / 11);
                  return (
                    <div key={i} className="flex-1 text-center">
                      <div className="h-9 rounded-md border border-border/60"
                        style={{ background: `oklch(0.78 0.18 195 / ${intensity * 0.55 + 0.05})`, boxShadow: intensity > 0.8 ? "0 0 12px oklch(0.78 0.18 195 / 0.45)" : undefined }}
                        title={`${d.day} · ${d.hours}h`} />
                      <div className="mt-1 text-[10px] text-muted-foreground">{d.day}</div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            <div className="rounded border border-border/60 bg-card/40 p-2">
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Comm score</div>
              <div className="text-lg font-semibold">{Math.round((e.engagement + (e.sentiment + 1) * 50) / 2)}</div>
            </div>
            <div className="rounded border border-border/60 bg-card/40 p-2">
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Avg msgs/day</div>
              <div className="text-lg font-semibold">{Math.round(timeline.reduce((a, t) => a + t.messages, 0) / timeline.length)}</div>
            </div>
            <div className="rounded border border-border/60 bg-card/40 p-2">
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Avg overtime</div>
              <div className="text-lg font-semibold">{(timeline.reduce((a, t) => a + t.overtime, 0) / timeline.length).toFixed(1)}h</div>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
