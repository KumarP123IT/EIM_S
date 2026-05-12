import { useEffect, useState } from "react";
import { employees as seedEmployees, type Employee, type Risk } from "./mock-data";

const riskFromScore = (s: number): Risk =>
  s >= 80 ? "critical" : s >= 60 ? "high" : s >= 35 ? "medium" : "low";

export type LiveAlert = {
  id: string;
  severity: "critical" | "high" | "medium" | "low";
  title: string;
  desc: string;
  ts: number;
  employeeId?: string;
};

const ALERT_TEMPLATES: Array<(e: Employee) => Omit<LiveAlert, "id" | "ts">> = [
  (e) => ({ severity: "high", employeeId: e.id, title: `Burnout risk increased for ${e.name}`, desc: `Overtime spike detected — burnout score climbed to ${Math.min(99, e.burnout + 7)}.` }),
  (e) => ({ severity: "medium", employeeId: e.id, title: `Sentiment dropped in ${e.department}`, desc: `Negative tone in last 12 messages from ${e.name.split(" ")[0]}'s squad.` }),
  (e) => ({ severity: "critical", employeeId: e.id, title: `Resignation signal — ${e.name}`, desc: `Recruiter outreach + LinkedIn activity + 3 PTO requests in 14 days.` }),
  (e) => ({ severity: "low", employeeId: e.id, title: `High overtime detected — ${e.name}`, desc: `+12h above 30-day baseline this week.` }),
  (e) => ({ severity: "medium", employeeId: e.id, title: `Collaboration drop — ${e.department}`, desc: `Cross-team mentions for ${e.name.split(" ")[0]} fell 22% WoW.` }),
  (e) => ({ severity: "high", employeeId: e.id, title: `Toxicity spike near ${e.name}`, desc: `Channel toxicity score crossed 0.45 in the last 6h.` }),
];

type Listener = () => void;

class LiveStore {
  employees: Employee[];
  alerts: LiveAlert[] = [];
  tick = 0;
  listeners = new Set<Listener>();
  private interval: ReturnType<typeof setInterval> | null = null;

  constructor() {
    this.employees = seedEmployees.map((e) => ({ ...e }));
    // seed a few alerts so first render has content
    for (let i = 0; i < 4; i++) this.spawnAlert(i * 1000);
  }

  subscribe(l: Listener) {
    this.listeners.add(l);
    if (!this.interval) this.start();
    return () => {
      this.listeners.delete(l);
      if (this.listeners.size === 0 && this.interval) {
        clearInterval(this.interval);
        this.interval = null;
      }
    };
  }

  private emit() {
    this.listeners.forEach((l) => l());
  }

  private start() {
    this.interval = setInterval(() => {
      this.tick++;
      // mutate 2-3 employees' scores slightly
      const n = 2 + Math.floor(Math.random() * 2);
      for (let i = 0; i < n; i++) {
        const idx = Math.floor(Math.random() * this.employees.length);
        const e = this.employees[idx];
        const drift = (k: number) => Math.max(0, Math.min(100, k + Math.round((Math.random() - 0.45) * 6)));
        const burnout = drift(e.burnout);
        const engagement = drift(e.engagement);
        const productivity = drift(e.productivity);
        const resignationRisk = drift(e.resignationRisk);
        const sentiment = +Math.max(-1, Math.min(1, e.sentiment + (Math.random() - 0.5) * 0.1)).toFixed(2);
        this.employees[idx] = {
          ...e, burnout, engagement, productivity, resignationRisk, sentiment,
          risk: riskFromScore(Math.max(burnout, resignationRisk)),
        };
      }
      // occasionally spawn an alert
      if (Math.random() < 0.7) this.spawnAlert();
      this.emit();
    }, 2500);
  }

  private spawnAlert(offsetMs = 0) {
    const e = this.employees[Math.floor(Math.random() * this.employees.length)];
    const tpl = ALERT_TEMPLATES[Math.floor(Math.random() * ALERT_TEMPLATES.length)];
    const a: LiveAlert = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      ts: Date.now() - offsetMs,
      ...tpl(e),
    };
    this.alerts = [a, ...this.alerts].slice(0, 30);
  }
}

let _store: LiveStore | null = null;
function getStore() {
  if (!_store) _store = new LiveStore();
  return _store;
}

export function useLive() {
  const store = getStore();
  const [, setT] = useState(0);
  useEffect(() => store.subscribe(() => setT((x) => x + 1)), [store]);
  return {
    employees: store.employees,
    alerts: store.alerts,
    tick: store.tick,
  };
}

export function useLiveEmployee(id: string) {
  const { employees } = useLive();
  return employees.find((e) => e.id === id);
}

export function timeAgo(ts: number) {
  const s = Math.max(1, Math.floor((Date.now() - ts) / 1000));
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

// Generate per-employee historical timelines (deterministic by id)
export function employeeTimeline(id: string) {
  const seed = id.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  const rand = (n: number) => {
    const x = Math.sin(seed + n) * 10000;
    return x - Math.floor(x);
  };
  return Array.from({ length: 30 }, (_, i) => ({
    day: `D${i + 1}`,
    burnout: Math.round(40 + Math.sin(i / 4 + seed) * 18 + rand(i) * 14),
    sentiment: +(0.1 + Math.cos(i / 5 + seed / 3) * 0.4 + (rand(i + 7) - 0.5) * 0.2).toFixed(2),
    productivity: Math.round(60 + Math.cos(i / 6 + seed) * 14 + rand(i + 3) * 10),
    overtime: Math.max(0, Math.round(Math.sin(i / 3 + seed) * 4 + rand(i + 11) * 5)),
    messages: Math.round(20 + rand(i + 17) * 60),
  }));
}

export function attendancePattern(id: string) {
  const seed = id.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];
  return Array.from({ length: 4 * 5 }, (_, i) => {
    const x = Math.sin(seed + i) * 10000;
    const r = x - Math.floor(x);
    return { week: `W${Math.floor(i / 5) + 1}`, day: days[i % 5], hours: +(6 + r * 5).toFixed(1) };
  });
}

export function explainability(e: Employee) {
  // Synthesize realistic drivers from the employee's scores
  const factors = [
    { label: "Overtime spikes", weight: Math.min(40, Math.round(e.burnout * 0.45)), trend: "+18%", detail: "Worked 11h+ on 4 of last 7 days." },
    { label: "Reduced collaboration", weight: Math.round((100 - e.engagement) * 0.35), trend: "-22%", detail: "Cross-team mentions down 22% WoW." },
    { label: "Negative sentiment trend", weight: Math.round((1 - (e.sentiment + 1) / 2) * 35), trend: e.sentiment < 0 ? "-0.31" : "-0.08", detail: "Tone in messages drifted negative for 9 days." },
    { label: "Missed deadlines", weight: Math.round((100 - e.productivity) * 0.3), trend: "+3", detail: "3 sprint commitments slipped this cycle." },
    { label: "PTO + recruiter signals", weight: Math.round(e.resignationRisk * 0.25), trend: "+2", detail: "External profile views and PTO requests rising." },
  ]
    .filter((f) => f.weight > 4)
    .sort((a, b) => b.weight - a.weight);
  const total = factors.reduce((a, f) => a + f.weight, 0) || 1;
  return factors.map((f) => ({ ...f, contribution: Math.round((f.weight / total) * 100) }));
}
