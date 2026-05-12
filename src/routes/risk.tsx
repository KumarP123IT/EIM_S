import { createFileRoute } from "@tanstack/react-router";
import {
  CartesianGrid, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis, ZAxis,
} from "recharts";
import { GlassCard, SectionTitle } from "@/components/glass-card";
import { employees, departmentMetrics } from "@/lib/mock-data";
import { motion } from "framer-motion";

export const Route = createFileRoute("/risk")({
  head: () => ({ meta: [{ title: "Risk Intelligence — Sentient.HR" }] }),
  component: RiskPage,
});

const tooltipStyle = {
  background: "oklch(0.18 0.04 265 / 0.95)",
  border: "1px solid oklch(1 0 0 / 0.08)",
  borderRadius: 8, fontSize: 12, color: "white",
};

function Heatmap() {
  // 7 deps × 5 risk dimensions
  const dims = ["Burnout", "Resignation", "Disengage", "Conflict", "Quiet quit"];
  const seedV = (i: number, j: number) => {
    const x = Math.sin((i + 1) * 9.7 + (j + 1) * 4.3) * 10000;
    return Math.abs(x - Math.floor(x));
  };
  return (
    <div className="overflow-x-auto">
      <div className="grid min-w-[640px] grid-cols-[140px_repeat(5,1fr)] gap-1 text-xs">
        <div />
        {dims.map((d) => <div key={d} className="px-2 py-1 text-center text-[10px] uppercase tracking-wider text-muted-foreground">{d}</div>)}
        {departmentMetrics.map((dm, i) => (
          <div key={dm.department} className="contents">
            <div className="flex items-center px-2 py-1 text-muted-foreground">{dm.department}</div>
            {dims.map((_, j) => {
              const v = Math.round(seedV(i, j) * 100);
              const intensity = v / 100;
              const hue = v > 70 ? 22 : v > 45 ? 80 : 195;
              return (
                <motion.div key={`${i}-${j}`} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: (i + j) * 0.02 }}
                  className="grid h-12 place-items-center rounded-md text-xs font-medium tabular-nums"
                  style={{
                    background: `oklch(${0.25 + intensity * 0.4} ${0.1 + intensity * 0.15} ${hue} / ${0.25 + intensity * 0.6})`,
                    boxShadow: intensity > 0.7 ? `0 0 14px oklch(0.6 0.22 ${hue} / 0.45)` : undefined,
                    border: "1px solid oklch(1 0 0 / 0.06)",
                  }}>
                  {v}
                </motion.div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

function RiskPage() {
  const scatter = employees.map((e) => ({
    x: e.burnout, y: e.resignationRisk, z: 100 - e.engagement, name: e.name, dept: e.department,
  }));

  return (
    <div className="mx-auto max-w-[1500px] space-y-4">
      <div>
        <div className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">Risk Intelligence</div>
        <h1 className="mt-1 text-2xl font-semibold">Predictive risk surface</h1>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <GlassCard className="lg:col-span-2">
          <SectionTitle eyebrow="Scatter" title="Burnout × Resignation intent" />
          <div className="h-96">
            <ResponsiveContainer>
              <ScatterChart margin={{ left: 0, right: 8, top: 8, bottom: 8 }}>
                <CartesianGrid stroke="oklch(1 0 0 / 0.06)" />
                <XAxis type="number" dataKey="x" name="Burnout" tick={{ fontSize: 10, fill: "oklch(0.7 0.03 255)" }} />
                <YAxis type="number" dataKey="y" name="Intent" tick={{ fontSize: 10, fill: "oklch(0.7 0.03 255)" }} />
                <ZAxis dataKey="z" range={[60, 300]} />
                <Tooltip cursor={{ strokeDasharray: "3 3" }} contentStyle={tooltipStyle}
                  formatter={(v: number, n: string) => [v, n]} />
                <Scatter data={scatter} fill="oklch(0.7 0.24 295)" />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard>
          <SectionTitle eyebrow="Model output" title="Org risk gauges" />
          {[
            { label: "Resignation pressure", v: 64, c: "var(--neon-violet)" },
            { label: "Burnout saturation", v: 71, c: "var(--danger)" },
            { label: "Quiet quitting index", v: 38, c: "var(--warning)" },
            { label: "Toxicity exposure", v: 22, c: "var(--neon-cyan)" },
          ].map((g) => (
            <div key={g.label} className="mb-4">
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="text-muted-foreground">{g.label}</span>
                <span className="font-semibold tabular-nums">{g.v}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-card/60">
                <motion.div initial={{ width: 0 }} animate={{ width: `${g.v}%` }}
                  transition={{ duration: 1, ease: "easeOut" }}
                  className="h-full rounded-full"
                  style={{ background: `linear-gradient(90deg, oklch(0.78 0.18 195), ${g.c})`, boxShadow: `0 0 10px ${g.c}` }} />
              </div>
            </div>
          ))}
        </GlassCard>
      </div>

      <GlassCard>
        <SectionTitle eyebrow="Heatmap" title="Department × Risk dimension" />
        <Heatmap />
      </GlassCard>
    </div>
  );
}
