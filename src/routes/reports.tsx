import { createFileRoute } from "@tanstack/react-router";
import { Download, FileBarChart, Sparkles } from "lucide-react";
import { GlassCard, SectionTitle } from "@/components/glass-card";
import { kpis, departmentMetrics } from "@/lib/mock-data";

export const Route = createFileRoute("/reports")({
  head: () => ({ meta: [{ title: "Reports — Sentient.HR" }] }),
  component: Reports,
});

function Reports() {
  const today = new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" });

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <div className="flex items-end justify-between">
        <div>
          <div className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">AI-generated</div>
          <h1 className="mt-1 text-2xl font-semibold">Weekly executive brief</h1>
          <p className="text-xs text-muted-foreground">{today}</p>
        </div>
        <button className="flex items-center gap-1.5 rounded-md bg-gradient-to-r from-primary to-accent px-3.5 py-2 text-xs font-semibold text-primary-foreground glow-cyan">
          <Download className="h-3.5 w-3.5" /> Export PDF
        </button>
      </div>

      <GlassCard>
        <div className="flex items-center gap-2 text-[color:var(--neon-violet)]">
          <Sparkles className="h-4 w-4" />
          <span className="text-[11px] uppercase tracking-[0.18em]">Headline</span>
        </div>
        <h2 className="mt-2 text-xl font-semibold leading-snug">
          Workforce health is <span className="text-gradient">stable</span>, with concentrated risk in Sales and Engineering.
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Across {kpis.totalEmployees.toLocaleString()} employees, net sentiment edged up to {kpis.netSentiment > 0 ? "+" : ""}{kpis.netSentiment} this week.
          Engagement is at {kpis.avgEngagement}% and the burnout index landed at {kpis.avgBurnout}.
          {kpis.highRisk} employees are now in the high or critical risk band — a {kpis.highRisk > 30 ? "material" : "modest"} increase from last cycle.
          The model projects a 90-day attrition probability of <span className="font-semibold text-foreground">7.4%</span>, driven mainly by Sales workload pressure and stalled growth conversations in Engineering.
        </p>
      </GlassCard>

      <div className="grid gap-4 md:grid-cols-3">
        {[
          { label: "Active employees", v: kpis.activeNow, sub: "real-time" },
          { label: "High-risk count", v: kpis.highRisk, sub: "+3 vs last week" },
          { label: "Avg engagement", v: `${kpis.avgEngagement}%`, sub: "+1.4%" },
        ].map((k) => (
          <GlassCard key={k.label}>
            <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">{k.label}</div>
            <div className="mt-1 text-3xl font-semibold tabular-nums">{k.v}</div>
            <div className="mt-1 text-[11px] text-muted-foreground">{k.sub}</div>
          </GlassCard>
        ))}
      </div>

      <GlassCard>
        <SectionTitle eyebrow="Section 1" title="Department breakdown" action={<FileBarChart className="h-4 w-4 text-muted-foreground" />} />
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border/60 text-left text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
              <th className="py-2">Department</th>
              <th className="py-2">Engagement</th>
              <th className="py-2">Burnout</th>
              <th className="py-2">Productivity</th>
              <th className="py-2">Trend</th>
            </tr>
          </thead>
          <tbody>
            {departmentMetrics.map((d) => (
              <tr key={d.department} className="border-b border-border/40">
                <td className="py-2.5 font-medium">{d.department}</td>
                <td className="py-2.5 tabular-nums">{d.engagement}</td>
                <td className="py-2.5 tabular-nums text-[color:var(--danger)]">{d.burnout}</td>
                <td className="py-2.5 tabular-nums">{d.productivity}</td>
                <td className="py-2.5 text-xs text-muted-foreground">
                  {d.burnout > 65 ? "⚠ rising" : d.engagement > 70 ? "↑ improving" : "→ stable"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </GlassCard>

      <GlassCard>
        <SectionTitle eyebrow="Section 2" title="Recommended actions" />
        <ol className="space-y-3 text-sm">
          {[
            { t: "Workload audit — Sales", b: "Pull last 14 days of pipeline activity vs target. Re-balance accounts for the 4 reps over 120% capacity." },
            { t: "Focus-mode policy — Engineering (2 weeks)", b: "Block deep-work mornings, reduce sync meetings 30%. Projected burnout reduction: −11%." },
            { t: "Targeted 1:1s — 5 critical-band employees", b: "Pre-built talking points and sentiment context available in the Copilot tab." },
            { t: "Recognition campaign — Design", b: "Public shoutouts for the team's leading engagement signals to reinforce the trend." },
          ].map((a, i) => (
            <li key={i} className="flex gap-3 rounded-lg border border-border/60 bg-card/40 p-3">
              <div className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-gradient-to-br from-primary to-accent text-[11px] font-semibold text-primary-foreground">
                {i + 1}
              </div>
              <div>
                <div className="font-medium">{a.t}</div>
                <div className="mt-0.5 text-xs text-muted-foreground">{a.b}</div>
              </div>
            </li>
          ))}
        </ol>
      </GlassCard>
    </div>
  );
}
