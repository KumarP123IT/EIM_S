import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Search, Filter } from "lucide-react";
import { GlassCard, SectionTitle } from "@/components/glass-card";
import { type Risk } from "@/lib/mock-data";
import { useLive } from "@/lib/live-store";

export const Route = createFileRoute("/workforce")({
  head: () => ({ meta: [{ title: "Workforce — Sentient.HR" }] }),
  component: Workforce,
});

const riskColor: Record<Risk, string> = {
  low: "text-[color:var(--success)] border-[color:var(--success)]/40 bg-[color:var(--success)]/10",
  medium: "text-[color:var(--warning)] border-[color:var(--warning)]/40 bg-[color:var(--warning)]/10",
  high: "text-[color:var(--neon-violet)] border-accent/40 bg-accent/10",
  critical: "text-[color:var(--danger)] border-[color:var(--danger)]/40 bg-[color:var(--danger)]/10",
};

function Bar({ value, color = "var(--neon-cyan)" }: { value: number; color?: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-20 overflow-hidden rounded-full bg-card/60">
        <div className="h-full rounded-full" style={{ width: `${value}%`, background: color, boxShadow: `0 0 8px ${color}` }} />
      </div>
      <span className="w-8 text-right text-xs tabular-nums">{value}</span>
    </div>
  );
}

function Workforce() {
  const [q, setQ] = useState("");
  const [riskFilter, setRiskFilter] = useState<Risk | "all">("all");
  const { employees } = useLive();
  const filtered = employees.filter(
    (e) =>
      (riskFilter === "all" || e.risk === riskFilter) &&
      (q === "" || e.name.toLowerCase().includes(q.toLowerCase()) || e.department.toLowerCase().includes(q.toLowerCase())),
  );

  return (
    <div className="mx-auto max-w-[1500px] space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">Workforce</div>
          <h1 className="mt-1 text-2xl font-semibold">All employees</h1>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 rounded-md border border-border/60 bg-card/40 px-2.5 py-1.5 text-xs">
            <Search className="h-3.5 w-3.5 text-muted-foreground" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or department"
              className="w-56 bg-transparent outline-none placeholder:text-muted-foreground" />
          </div>
          <div className="flex items-center gap-1 rounded-md border border-border/60 bg-card/40 px-1 py-1 text-xs">
            <Filter className="ml-1.5 h-3.5 w-3.5 text-muted-foreground" />
            {(["all", "low", "medium", "high", "critical"] as const).map((r) => (
              <button key={r} onClick={() => setRiskFilter(r)}
                className={`rounded px-2.5 py-1 capitalize transition ${riskFilter === r ? "bg-primary/20 text-foreground" : "text-muted-foreground hover:text-foreground"}`}>
                {r}
              </button>
            ))}
          </div>
        </div>
      </div>

      <GlassCard className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/60 bg-card/30 text-left text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                <th className="px-4 py-3">Employee</th>
                <th className="px-3 py-3">Department</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3">Engagement</th>
                <th className="px-3 py-3">Burnout</th>
                <th className="px-3 py-3">Productivity</th>
                <th className="px-3 py-3">Resign intent</th>
                <th className="px-3 py-3">Risk</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((e) => (
                <tr key={e.id} className="cursor-pointer border-b border-border/40 transition hover:bg-card/40">
                  <td className="px-4 py-3">
                    <Link to="/employee/$id" params={{ id: e.id }} className="flex items-center gap-2.5">
                      <div className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-primary/40 to-accent/40 text-[11px] font-semibold">
                        {e.avatar}
                      </div>
                      <div>
                        <div className="font-medium hover:text-[color:var(--neon-cyan)]">{e.name}</div>
                        <div className="text-[11px] text-muted-foreground">{e.role}</div>
                      </div>
                    </Link>
                  </td>
                  <td className="px-3 py-3 text-muted-foreground">{e.department}</td>
                  <td className="px-3 py-3">
                    <span className="inline-flex items-center gap-1.5 text-xs">
                      <span className={`h-1.5 w-1.5 rounded-full ${e.status === "online" ? "bg-[color:var(--success)]" : e.status === "away" ? "bg-[color:var(--warning)]" : "bg-muted-foreground"}`} />
                      <span className="capitalize">{e.status}</span>
                    </span>
                  </td>
                  <td className="px-3 py-3"><Bar value={e.engagement} color="var(--neon-cyan)" /></td>
                  <td className="px-3 py-3"><Bar value={e.burnout} color="var(--danger)" /></td>
                  <td className="px-3 py-3"><Bar value={e.productivity} color="var(--neon-violet)" /></td>
                  <td className="px-3 py-3 font-semibold tabular-nums">{e.resignationRisk}</td>
                  <td className="px-3 py-3">
                    <span className={`rounded-full border px-2 py-0.5 text-[10px] uppercase tracking-wider ${riskColor[e.risk]}`}>
                      {e.risk}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>

      <SectionTitle eyebrow="Footer" title="" />
    </div>
  );
}
