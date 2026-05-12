import { createFileRoute, Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { useLive, timeAgo } from "@/lib/live-store";
import {
  Users, Activity, AlertTriangle, Heart, Flame, TrendingUp, Sparkles, ArrowUpRight, ArrowDownRight,
} from "lucide-react";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Line,
  PolarAngleAxis, PolarGrid, Radar, RadarChart, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { GlassCard, SectionTitle } from "@/components/glass-card";
import {
  kpis, sentimentTrend, riskDistribution, departmentMetrics, productivityTrend,
  aiInsights,
} from "@/lib/mock-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Command Center — Sentient.HR" },
      { name: "description", content: "Real-time AI command center for workforce health, risk, and intent signals." },
    ],
  }),
  component: CommandCenter,
});

const tooltipStyle = {
  background: "oklch(0.18 0.04 265 / 0.95)",
  border: "1px solid oklch(1 0 0 / 0.08)",
  borderRadius: 8,
  fontSize: 12,
  color: "white",
};

function Kpi({
  icon: Icon, label, value, delta, tone = "cyan",
}: {
  icon: typeof Users; label: string; value: string | number; delta: string;
  tone?: "cyan" | "violet" | "danger" | "success" | "warning";
}) {
  const toneColor: Record<string, string> = {
    cyan: "text-[color:var(--neon-cyan)]",
    violet: "text-[color:var(--neon-violet)]",
    danger: "text-[color:var(--danger)]",
    success: "text-[color:var(--success)]",
    warning: "text-[color:var(--warning)]",
  };
  const positive = delta.startsWith("+");
  return (
    <GlassCard className="relative overflow-hidden">
      <div className={`absolute -right-6 -top-6 h-24 w-24 rounded-full opacity-20 blur-2xl ${tone === "danger" ? "bg-[color:var(--danger)]" : tone === "success" ? "bg-[color:var(--success)]" : tone === "violet" ? "bg-accent" : "bg-primary"}`} />
      <div className="flex items-start justify-between">
        <div className={`grid h-9 w-9 place-items-center rounded-lg bg-card/60 ${toneColor[tone]}`}>
          <Icon className="h-4 w-4" />
        </div>
        <div className={`flex items-center gap-1 text-[11px] font-medium ${positive ? "text-[color:var(--success)]" : "text-[color:var(--danger)]"}`}>
          {positive ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
          {delta}
        </div>
      </div>
      <div className="mt-4 text-[11px] uppercase tracking-[0.18em] text-muted-foreground">{label}</div>
      <div className="mt-1 text-3xl font-semibold tracking-tight">{value}</div>
    </GlassCard>
  );
}

function CommandCenter() {
  const live = useLive();
  const radarData = departmentMetrics.map((d) => ({
    department: d.department, Engagement: d.engagement, Burnout: d.burnout, Productivity: d.productivity,
  }));
  const topRisk = useMemo(
    () => [...live.employees].sort((a, b) => b.resignationRisk - a.resignationRisk).slice(0, 6),
    [live.employees],
  );
  const liveKpis = useMemo(() => ({
    totalEmployees: kpis.totalEmployees,
    activeNow: kpis.activeNow + (live.tick % 7) - 3,
    highRisk: live.employees.filter((e) => e.risk === "high" || e.risk === "critical").length,
    avgEngagement: Math.round(live.employees.reduce((a, e) => a + e.engagement, 0) / live.employees.length),
    avgBurnout: Math.round(live.employees.reduce((a, e) => a + e.burnout, 0) / live.employees.length),
    netSentiment: +(live.employees.reduce((a, e) => a + e.sentiment, 0) / live.employees.length).toFixed(2),
  }), [live.employees, live.tick]);
  // Live-extending sentiment trend: keep last 30 ticks
  const [stream, setStream] = useState(() => sentimentTrend);
  useEffect(() => {
    setStream((prev) => {
      const last = prev[prev.length - 1];
      const next = {
        day: `T${live.tick}`,
        sentiment: +Math.max(-1, Math.min(1, last.sentiment + (Math.random() - 0.5) * 0.12)).toFixed(2),
        toxicity: +Math.max(0, Math.min(1, last.toxicity + (Math.random() - 0.5) * 0.06)).toFixed(2),
        motivation: +Math.max(0, Math.min(1, last.motivation + (Math.random() - 0.5) * 0.08)).toFixed(2),
      };
      return [...prev.slice(1), next];
    });
  }, [live.tick]);


  return (
    <div className="mx-auto max-w-[1500px] space-y-6">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
        className="relative overflow-hidden rounded-2xl border border-border/60 glass-strong p-6 grid-bg"
      >
        <div className="absolute inset-0 -z-10 opacity-60"
             style={{ background: "radial-gradient(600px at 10% 0%, oklch(0.7 0.24 295 / 0.25), transparent), radial-gradient(500px at 90% 100%, oklch(0.78 0.18 195 / 0.22), transparent)" }} />
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
              <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
              Live · Org-wide telemetry
            </div>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl">
              Workforce <span className="text-gradient">intent signals</span> are stable today.
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
              5 critical alerts opened in the last 24h. Net sentiment improving in Engineering, declining in Sales.
              Copilot recommends 2 interventions.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button className="rounded-md border border-border/60 bg-card/40 px-3.5 py-2 text-xs font-medium hover:bg-card/60">
              Export brief
            </button>
            <button className="flex items-center gap-1.5 rounded-md bg-gradient-to-r from-primary to-accent px-3.5 py-2 text-xs font-semibold text-primary-foreground shadow-[var(--shadow-glow-cyan)]">
              <Sparkles className="h-3.5 w-3.5" /> Ask Copilot
            </button>
          </div>
        </div>
      </motion.div>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        <Kpi icon={Users} label="Total employees" value={liveKpis.totalEmployees.toLocaleString()} delta="+2.1%" tone="cyan" />
        <Kpi icon={Activity} label="Active now" value={liveKpis.activeNow} delta={`${(live.tick % 7) - 3 >= 0 ? "+" : ""}${(live.tick % 7) - 3}`} tone="success" />
        <Kpi icon={AlertTriangle} label="High-risk" value={liveKpis.highRisk} delta="+3" tone="danger" />
        <Kpi icon={Heart} label="Engagement" value={`${liveKpis.avgEngagement}%`} delta="+1.4%" tone="violet" />
        <Kpi icon={Flame} label="Burnout idx" value={liveKpis.avgBurnout} delta="-2.0" tone="warning" />
        <Kpi icon={TrendingUp} label="Net sentiment" value={liveKpis.netSentiment > 0 ? `+${liveKpis.netSentiment}` : liveKpis.netSentiment} delta="+0.04" tone="cyan" />
      </div>

      {/* Big charts */}
      <div className="grid gap-4 lg:grid-cols-3">
        <GlassCard className="lg:col-span-2">
          <SectionTitle eyebrow="30-day stream" title="Sentiment, motivation & toxicity"
            action={<div className="flex gap-3 text-[10px] text-muted-foreground">
              <span><i className="mr-1 inline-block h-2 w-2 rounded-full bg-primary" />Sentiment</span>
              <span><i className="mr-1 inline-block h-2 w-2 rounded-full bg-accent" />Motivation</span>
              <span><i className="mr-1 inline-block h-2 w-2 rounded-full bg-[color:var(--danger)]" />Toxicity</span>
            </div>} />
          <div className="h-72">
            <ResponsiveContainer>
              <AreaChart data={stream} margin={{ left: -20, right: 8, top: 8, bottom: 0 }}>
                <defs>
                  <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="oklch(0.78 0.18 195)" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="oklch(0.78 0.18 195)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="oklch(0.7 0.24 295)" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="oklch(0.7 0.24 295)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="oklch(1 0 0 / 0.06)" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 10, fill: "oklch(0.7 0.03 255)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "oklch(0.7 0.03 255)" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area dataKey="sentiment" stroke="oklch(0.78 0.18 195)" strokeWidth={2} fill="url(#g1)" />
                <Area dataKey="motivation" stroke="oklch(0.7 0.24 295)" strokeWidth={2} fill="url(#g2)" />
                <Line dataKey="toxicity" stroke="oklch(0.68 0.24 22)" strokeWidth={2} dot={false} type="monotone" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard>
          <SectionTitle eyebrow="Distribution" title="Risk cohort breakdown" />
          <div className="space-y-3">
            {riskDistribution.map((r) => {
              const total = riskDistribution.reduce((a, x) => a + x.value, 0);
              const pct = Math.round((r.value / total) * 100);
              return (
                <div key={r.name}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">{r.name}</span>
                    <span className="font-medium">{r.value} <span className="text-muted-foreground">({pct}%)</span></span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-card/60">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                      className="h-full rounded-full"
                      style={{ background: r.color, boxShadow: `0 0 12px ${r.color}` }} />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-5 rounded-lg border border-border/60 bg-card/40 p-3">
            <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Predicted churn (90d)</div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-gradient">7.4%</span>
              <span className="text-[11px] text-[color:var(--danger)]">+0.8 vs last cycle</span>
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Department + productivity */}
      <div className="grid gap-4 lg:grid-cols-3">
        <GlassCard className="lg:col-span-2">
          <SectionTitle eyebrow="Department health" title="Engagement vs Burnout vs Productivity" />
          <div className="h-72">
            <ResponsiveContainer>
              <RadarChart data={radarData}>
                <PolarGrid stroke="oklch(1 0 0 / 0.08)" />
                <PolarAngleAxis dataKey="department" tick={{ fontSize: 11, fill: "oklch(0.85 0.02 250)" }} />
                <Radar dataKey="Engagement" stroke="oklch(0.78 0.18 195)" fill="oklch(0.78 0.18 195)" fillOpacity={0.25} />
                <Radar dataKey="Burnout" stroke="oklch(0.68 0.24 22)" fill="oklch(0.68 0.24 22)" fillOpacity={0.18} />
                <Radar dataKey="Productivity" stroke="oklch(0.7 0.24 295)" fill="oklch(0.7 0.24 295)" fillOpacity={0.2} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Tooltip contentStyle={tooltipStyle} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard>
          <SectionTitle eyebrow="Forecast" title="Productivity trajectory" />
          <div className="h-72">
            <ResponsiveContainer>
              <BarChart data={productivityTrend} margin={{ left: -20, right: 8, top: 8, bottom: 0 }}>
                <CartesianGrid stroke="oklch(1 0 0 / 0.06)" vertical={false} />
                <XAxis dataKey="week" tick={{ fontSize: 10, fill: "oklch(0.7 0.03 255)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "oklch(0.7 0.03 255)" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="team" radius={[4, 4, 0, 0]}>
                  {productivityTrend.map((_, i) => (
                    <Cell key={i} fill={i === productivityTrend.length - 1 ? "oklch(0.7 0.24 295)" : "oklch(0.78 0.18 195 / 0.7)"} />
                  ))}
                </Bar>
                <Line type="monotone" dataKey="forecast" stroke="oklch(0.82 0.17 80)" strokeDasharray="4 3" dot={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>

      {/* Alerts + AI Insights + High-risk list */}
      <div className="grid gap-4 lg:grid-cols-3">
        <GlassCard>
          <SectionTitle eyebrow="Live feed" title="Real-time alerts"
            action={<span className="flex items-center gap-1.5 text-[10px] text-[color:var(--success)]">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[color:var(--success)] opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[color:var(--success)]" />
              </span>
              streaming
            </span>} />
          <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
            <AnimatePresence initial={false}>
              {live.alerts.slice(0, 8).map((a) => {
                const sev: Record<string, string> = {
                  critical: "border-[color:var(--danger)]/40 bg-[color:var(--danger)]/10 text-[color:var(--danger)]",
                  high: "border-accent/40 bg-accent/10 text-[color:var(--neon-violet)]",
                  medium: "border-[color:var(--warning)]/40 bg-[color:var(--warning)]/10 text-[color:var(--warning)]",
                  low: "border-primary/40 bg-primary/10 text-[color:var(--neon-cyan)]",
                };
                const inner = (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider ${sev[a.severity]}`}>
                        {a.severity}
                      </span>
                      <span className="text-[10px] text-muted-foreground">{timeAgo(a.ts)}</span>
                    </div>
                    <div className="mt-2 text-sm font-medium">{a.title}</div>
                    <div className="mt-1 text-xs text-muted-foreground">{a.desc}</div>
                  </>
                );
                return (
                  <motion.div key={a.id}
                    initial={{ opacity: 0, x: -12, height: 0 }}
                    animate={{ opacity: 1, x: 0, height: "auto" }}
                    exit={{ opacity: 0, x: 12 }}
                    transition={{ duration: 0.35 }}
                    className="rounded-lg border border-border/60 bg-card/40 p-3 transition hover:bg-card/60">
                    {a.employeeId ? (
                      <Link to="/employee/$id" params={{ id: a.employeeId }} className="block">{inner}</Link>
                    ) : inner}
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </GlassCard>

        <GlassCard>
          <SectionTitle eyebrow="Copilot" title="AI insights" action={<Sparkles className="h-4 w-4 text-[color:var(--neon-violet)]" />} />
          <div className="space-y-3">
            {aiInsights.map((i, idx) => (
              <div key={idx} className="rounded-lg border border-border/60 bg-gradient-to-br from-card/60 to-card/30 p-3">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-medium">{i.title}</div>
                  <div className="rounded-full border border-accent/40 bg-accent/10 px-1.5 py-0.5 text-[10px] text-[color:var(--neon-violet)]">
                    {Math.round(i.confidence * 100)}% conf
                  </div>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{i.body}</p>
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard>
          <SectionTitle eyebrow="Watchlist" title="Top risk employees" />
          <div className="space-y-2.5">
            {topRisk.map((e) => (
              <Link key={e.id} to="/employee/$id" params={{ id: e.id }}
                className="flex items-center gap-3 rounded-lg border border-border/60 bg-card/40 p-2.5 transition hover:border-primary/40 hover:bg-card/70">
                <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-primary/40 to-accent/40 text-[11px] font-semibold">
                  {e.avatar}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium">{e.name}</div>
                  <div className="truncate text-[11px] text-muted-foreground">{e.role} · {e.department}</div>
                </div>
                <div className="text-right">
                  <motion.div key={e.resignationRisk} initial={{ scale: 1.2, color: "oklch(0.82 0.18 195)" }} animate={{ scale: 1 }}
                    className="text-sm font-semibold text-[color:var(--danger)] tabular-nums">{e.resignationRisk}</motion.div>
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground">intent</div>
                </div>
              </Link>
            ))}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
