// Realistic mock data for the Employee Intention Monitoring System
export type Risk = "low" | "medium" | "high" | "critical";

export type Employee = {
  id: string;
  name: string;
  role: string;
  department: string;
  avatar: string;
  resignationRisk: number; // 0-100
  burnout: number;
  engagement: number;
  productivity: number;
  sentiment: number; // -1 to 1
  status: "online" | "away" | "offline";
  risk: Risk;
  lastActive: string;
};

const avatars = ["AK", "MR", "JS", "LP", "TC", "NV", "OB", "EH", "RD", "SM", "FY", "GZ"];
const departments = ["Engineering", "Product", "Sales", "Marketing", "Support", "Design", "Finance"];
const roles = ["Senior Engineer", "PM", "Designer", "Account Exec", "Analyst", "Lead", "Specialist"];
const names = [
  "Aiko Kuroda", "Marcus Reed", "Julia Sosa", "Liam Park", "Tomás Costa",
  "Nia Vance", "Owen Brooks", "Elena Hart", "Rohan Desai", "Sara Mendes",
  "Felix Yano", "Greta Zayn", "Hugo Marin", "Ines Okafor", "Kai Lindqvist",
  "Maya Becker", "Noah Salim", "Priya Rao", "Quinn Devlin", "Rae Holloway",
];

const seed = (n: number) => {
  let x = Math.sin(n) * 10000;
  return x - Math.floor(x);
};

const riskFromScore = (s: number): Risk =>
  s >= 80 ? "critical" : s >= 60 ? "high" : s >= 35 ? "medium" : "low";

export const employees: Employee[] = names.map((name, i) => {
  const r = seed(i + 1);
  const resignationRisk = Math.round(15 + seed(i + 7) * 80);
  const burnout = Math.round(10 + seed(i + 3) * 85);
  const engagement = Math.round(30 + seed(i + 11) * 65);
  const productivity = Math.round(40 + seed(i + 17) * 55);
  const sentiment = +(seed(i + 23) * 1.6 - 0.8).toFixed(2);
  return {
    id: `EMP-${1000 + i}`,
    name,
    role: roles[i % roles.length],
    department: departments[i % departments.length],
    avatar: avatars[i % avatars.length],
    resignationRisk,
    burnout,
    engagement,
    productivity,
    sentiment,
    status: r > 0.7 ? "offline" : r > 0.4 ? "away" : "online",
    risk: riskFromScore(Math.max(resignationRisk, burnout)),
    lastActive: ["2m ago", "12m ago", "1h ago", "3h ago", "yesterday"][i % 5],
  };
});

export const kpis = {
  totalEmployees: 1284,
  activeNow: 742,
  highRisk: employees.filter((e) => e.risk === "high" || e.risk === "critical").length,
  avgEngagement: Math.round(
    employees.reduce((a, e) => a + e.engagement, 0) / employees.length,
  ),
  avgBurnout: Math.round(
    employees.reduce((a, e) => a + e.burnout, 0) / employees.length,
  ),
  netSentiment: +(
    employees.reduce((a, e) => a + e.sentiment, 0) / employees.length
  ).toFixed(2),
};

export const sentimentTrend = Array.from({ length: 30 }, (_, i) => ({
  day: `D${i + 1}`,
  sentiment: +(0.1 + Math.sin(i / 4) * 0.3 + seed(i) * 0.2).toFixed(2),
  toxicity: +(0.1 + seed(i + 50) * 0.25).toFixed(2),
  motivation: +(0.4 + Math.cos(i / 5) * 0.25 + seed(i + 9) * 0.15).toFixed(2),
}));

export const riskDistribution = [
  { name: "Low", value: employees.filter((e) => e.risk === "low").length, color: "var(--success)" },
  { name: "Medium", value: employees.filter((e) => e.risk === "medium").length, color: "var(--warning)" },
  { name: "High", value: employees.filter((e) => e.risk === "high").length, color: "var(--accent)" },
  { name: "Critical", value: employees.filter((e) => e.risk === "critical").length, color: "var(--danger)" },
];

export const departmentMetrics = departments.map((d) => {
  const inDept = employees.filter((e) => e.department === d);
  const avg = (k: keyof Employee) =>
    Math.round(inDept.reduce((a, e) => a + (e[k] as number), 0) / Math.max(inDept.length, 1));
  return {
    department: d,
    burnout: avg("burnout"),
    engagement: avg("engagement"),
    productivity: avg("productivity"),
  };
});

export const productivityTrend = Array.from({ length: 12 }, (_, i) => ({
  week: `W${i + 1}`,
  team: Math.round(60 + Math.sin(i / 2) * 12 + seed(i) * 8),
  forecast: Math.round(60 + Math.sin(i / 2) * 12 + 6),
}));

export const alerts = [
  { id: 1, severity: "critical" as const, title: "Spike in resignation signals — Sales team", time: "4m ago", desc: "5 employees flagged with >80% intent score in the last 24h." },
  { id: 2, severity: "high" as const, title: "Burnout threshold breached — Engineering", time: "21m ago", desc: "Avg burnout reached 78. Consider workload review." },
  { id: 3, severity: "medium" as const, title: "Negative sentiment trend in #product-feedback", time: "1h ago", desc: "Toxicity score up 18% week-over-week." },
  { id: 4, severity: "low" as const, title: "Attendance anomaly — 3 late check-ins", time: "2h ago", desc: "Pattern detected for the same cohort 3 days running." },
];

export const aiInsights = [
  {
    title: "Predicted resignation wave",
    body: "Model forecasts a 14% probability of >3 senior engineers leaving within 60 days. Drivers: workload, peer turnover, declining sentiment.",
    confidence: 0.86,
  },
  {
    title: "Quiet quitting cluster",
    body: "Identified 9 employees in Marketing showing reduced collaboration frequency and flat engagement curves over the last 4 weeks.",
    confidence: 0.74,
  },
  {
    title: "Wellness intervention opportunity",
    body: "Recommend a 2-week 'focus mode' policy for Engineering — model projects 11% burnout reduction.",
    confidence: 0.69,
  },
];
