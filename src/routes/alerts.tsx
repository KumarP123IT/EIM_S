import { createFileRoute, Link } from "@tanstack/react-router";
import { GlassCard, SectionTitle } from "@/components/glass-card";
import { useLive, timeAgo } from "@/lib/live-store";
import { motion, AnimatePresence } from "framer-motion";

export const Route = createFileRoute("/alerts")({
  head: () => ({ meta: [{ title: "Alerts — Sentient.HR" }] }),
  component: Alerts,
});

const sev: Record<string, string> = {
  critical: "border-[color:var(--danger)]/40 bg-[color:var(--danger)]/10 text-[color:var(--danger)]",
  high: "border-accent/40 bg-accent/10 text-[color:var(--neon-violet)]",
  medium: "border-[color:var(--warning)]/40 bg-[color:var(--warning)]/10 text-[color:var(--warning)]",
  low: "border-primary/40 bg-primary/10 text-[color:var(--neon-cyan)]",
};

function Alerts() {
  const { alerts } = useLive();
  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <div>
        <div className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">Notification center</div>
        <h1 className="mt-1 text-2xl font-semibold">Live alerts</h1>
        <p className="text-sm text-muted-foreground">Real-time signals streaming from the AI watchdog.</p>
      </div>

      <GlassCard>
        <SectionTitle eyebrow="Streaming" title="All channels"
          action={<span className="flex items-center gap-1.5 text-[10px] text-[color:var(--success)]">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[color:var(--success)] opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[color:var(--success)]" />
            </span>
            live · {alerts.length} events
          </span>} />
        <div className="space-y-3">
          <AnimatePresence initial={false}>
            {alerts.map((a) => (
              <motion.div key={a.id}
                initial={{ opacity: 0, x: -12, height: 0 }}
                animate={{ opacity: 1, x: 0, height: "auto" }}
                exit={{ opacity: 0, x: 12 }}
                transition={{ duration: 0.35 }}
                className="rounded-lg border border-border/60 bg-card/40 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className={`rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider ${sev[a.severity]}`}>
                    {a.severity}
                  </span>
                  <span className="text-[11px] text-muted-foreground">{timeAgo(a.ts)}</span>
                </div>
                <div className="mt-2 text-sm font-semibold">{a.title}</div>
                <div className="mt-1 text-xs text-muted-foreground">{a.desc}</div>
                <div className="mt-3 flex gap-2">
                  <button className="rounded-md border border-border/60 bg-card/60 px-2.5 py-1 text-[11px] hover:bg-card">Acknowledge</button>
                  {a.employeeId && (
                    <Link to="/employee/$id" params={{ id: a.employeeId }}
                      className="rounded-md border border-primary/40 bg-primary/10 px-2.5 py-1 text-[11px] text-[color:var(--neon-cyan)] hover:bg-primary/20">
                      Open profile
                    </Link>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </GlassCard>
    </div>
  );
}
