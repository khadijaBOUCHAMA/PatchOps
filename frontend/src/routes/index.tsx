import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line,
  LabelList,
} from "recharts";
import {
  Monitor,
  ShieldCheck,
  ShieldAlert,
  Clock,
  Eye,
  CheckCircle2,
  Info,
  AlertTriangle,
  UserPlus,
  Search,
  Download,
  FileText,
  ShieldHalf,
  ArrowDownToLine,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { api } from "@/lib/api/client";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Tableau de bord — SecPatchOps" },
      {
        name: "description",
        content: "Supervision centralisée des correctifs de sécurité, conformité et déploiements.",
      },
    ],
  }),
  component: Dashboard,
});

const complianceData = [
  { name: "Conformes", value: 15, color: "var(--success)" },
  { name: "Non conformes", value: 7, color: "var(--destructive)" },
  { name: "En attente", value: 2, color: "var(--warning)" },
];
const osData = [
  { name: "Windows", value: 16, color: "var(--info)" },
  { name: "Linux", value: 8, color: "oklch(0.55 0.18 295)" },
];
const severityData = [
  { name: "Critique", value: 89, color: "var(--destructive)" },
  { name: "Élevée", value: 56, color: "oklch(0.55 0.15 40)" },
  { name: "Moyenne", value: 32, color: "var(--warning)" },
  { name: "Faible", value: 12, color: "var(--info)" },
];
const trendData = Array.from({ length: 30 }, (_, i) => ({
  day: i + 1,
  Conformes: 10 + Math.round(Math.sin(i / 4) * 3 + i / 6),
  "Non conformes": 8 - Math.round(Math.cos(i / 5) * 2),
  "Patches appliqués": 4 + Math.round(Math.abs(Math.sin(i / 3)) * 6),
}));
const executions = [
  {
    target: "WIN11-CLIENT",
    os: "win",
    patch: "KB5031356",
    user: "admin.lab.local",
    date: "12/06/2026 14:32",
    status: "ok",
  },
  {
    target: "LINUX-CLIENT",
    os: "linux",
    patch: "openssl-3.0.13",
    user: "admin.lab.local",
    date: "12/06/2026 13:18",
    status: "ok",
  },
  {
    target: "WIN10-PC-02",
    os: "win",
    patch: "KB5031358",
    user: "system",
    date: "12/06/2026 12:04",
    status: "fail",
  },
  {
    target: "WIN11-CLIENT",
    os: "win",
    patch: "KB5030219",
    user: "admin.lab.local",
    date: "12/06/2026 09:47",
    status: "ok",
  },
  {
    target: "LINUX-CLIENT",
    os: "linux",
    patch: "kernel-6.6.30",
    user: "admin.lab.local",
    date: "11/06/2026 22:11",
    status: "fail",
  },
];
const activity = [
  {
    icon: CheckCircle2,
    color: "text-success",
    text: "Patch KB5031356 déployé avec succès sur WIN11-CLIENT",
    time: "Il y a 5 min",
  },
  {
    icon: Info,
    color: "text-info",
    text: "Synchronisation WSUS terminée — 12 nouveaux correctifs",
    time: "Il y a 24 min",
  },
  {
    icon: AlertTriangle,
    color: "text-warning",
    text: "Échec du déploiement sur WIN10-PC-02",
    time: "Il y a 1 h",
  },
  {
    icon: UserPlus,
    color: "text-info",
    text: "Nouvel utilisateur synchronisé depuis l'AD",
    time: "Il y a 2 h",
  },
  {
    icon: CheckCircle2,
    color: "text-success",
    text: "Approbation du lot « Critique – Juin »",
    time: "Il y a 3 h",
  },
];

function KpiCard({
  label,
  value,
  sub,
  color,
  Icon,
}: {
  label: string;
  value: string;
  sub: string;
  color: string;
  Icon: any;
}) {
  return (
    <div className="rounded-xl border bg-card p-5 flex items-start justify-between shadow-sm">
      <div>
        <div className="text-sm text-muted-foreground">{label}</div>
        <div className={`mt-2 text-3xl font-semibold ${color}`}>{value}</div>
        <div className="mt-1 text-xs text-muted-foreground">{sub}</div>
      </div>
      <div className={`rounded-lg p-3 bg-muted ${color}`}>
        <Icon className="h-6 w-6" />
      </div>
    </div>
  );
}

function DonutCenter({ total, label }: { total: number; label: string }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
      <div className="text-2xl font-bold text-foreground">{total}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );
}

function Dashboard() {
  const [selectedExecutionId, setSelectedExecutionId] = useState<string | null>(null);
  const { data: dashboard } = useQuery({
    queryKey: ["dashboard"],
    queryFn: api.dashboard,
    retry: 1,
  });

  const statusValue = (name: string) =>
    dashboard?.machineStatus.find((item) => item._id === name)?.value || 0;
  const osValue = (name: string) =>
    dashboard?.machinesByOs.find((item) => item._id === name)?.value || 0;
  const patchStatusValue = (name: string) =>
    dashboard?.patchStatus.find((item) => item._id === name)?.value || 0;

  const totalMachines = dashboard?.kpis.totalMachines || 0;
  const compliantMachines = dashboard ? statusValue("Conforme") : 0;
  const nonCompliantMachines = dashboard ? statusValue("Non conforme") : 0;
  const pendingMachines = dashboard ? statusValue("En attente") : 0;

  const complianceChartData = dashboard
    ? [
        { name: "Conformes", value: compliantMachines, color: "var(--success)" },
        { name: "Non conformes", value: nonCompliantMachines, color: "var(--destructive)" },
        { name: "En attente", value: pendingMachines, color: "var(--warning)" },
      ]
    : [];

  const osChartData = dashboard
    ? [
        { name: "Windows", value: osValue("Windows"), color: "var(--info)" },
        { name: "Linux", value: osValue("Linux"), color: "oklch(0.55 0.18 295)" },
      ].filter((item) => item.value > 0)
    : [];

  const severityChartData = dashboard
    ? dashboard.patchesBySeverity.map((item) => ({
        name: item._id,
        value: item.value,
        color:
          item._id === "Critique"
            ? "var(--destructive)"
            : item._id === "Elevee"
              ? "oklch(0.55 0.15 40)"
              : item._id === "Moyenne"
                ? "var(--warning)"
                : "var(--info)",
      }))
    : [];

  const executionRows = dashboard?.recentExecutions.length
    ? dashboard.recentExecutions.map((item) => ({
        _id: item._id,
        target: item.target,
        os: item.target.toLowerCase().includes("linux") ? "linux" : "win",
        patch: item.playbook,
        user: item.launchedBy,
        date: item.startedAt ? new Date(item.startedAt).toLocaleString("fr-FR") : "",
        status: item.status === "Succes" ? "ok" : "fail",
        duration: item.duration || "-",
        log: item.log || "Aucun log detaille pour cette execution.",
      }))
    : [];
  const selectedExecution =
    executionRows.find((item) => item._id === selectedExecutionId) ?? executionRows[0];
  const activityRows =
    dashboard?.recentActivity.slice(0, 4).map((item) => ({
      icon: Info,
      color: "text-info",
      text: `${item.action} - ${item.object}${item.detail ? `: ${item.detail}` : ""}`,
      time: new Date(item.createdAt).toLocaleString("fr-FR"),
    })) ?? [];
  const machineTotalForPercent = totalMachines || 1;

  return (
    <AppShell title="Tableau de bord">
      {/* KPIs */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Total Machines"
          value={String(totalMachines)}
          sub={`Windows: ${osValue("Windows")} | Linux: ${osValue("Linux")}`}
          color="text-primary"
          Icon={Monitor}
        />
        <KpiCard
          label="Conformes"
          value={String(compliantMachines)}
          sub={`${Math.round((compliantMachines / machineTotalForPercent) * 100)}% du parc`}
          color="text-success"
          Icon={ShieldCheck}
        />
        <KpiCard
          label="Non conformes"
          value={String(nonCompliantMachines)}
          sub={`${Math.round((nonCompliantMachines / machineTotalForPercent) * 100)}% du parc`}
          color="text-destructive"
          Icon={ShieldAlert}
        />
        <KpiCard
          label="En attente"
          value={String(pendingMachines)}
          sub={`${Math.round((pendingMachines / machineTotalForPercent) * 100)}% du parc`}
          color="text-warning"
          Icon={Clock}
        />
      </div>

      {/* Charts row */}
      <div className="grid gap-4 grid-cols-1 lg:grid-cols-3">
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <h2 className="font-semibold mb-4">Conformité globale</h2>
          <div className="flex items-center gap-4">
            <div className="relative h-48 w-48">
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={complianceChartData}
                    dataKey="value"
                    innerRadius={56}
                    outerRadius={80}
                    paddingAngle={2}
                  >
                    {complianceChartData.map((e, i) => (
                      <Cell key={i} fill={e.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <DonutCenter total={totalMachines} label="Machines" />
            </div>
            <ul className="text-sm space-y-2 flex-1">
              {complianceChartData.map((e) => (
                <li key={e.name} className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: e.color }} />
                    {e.name}
                  </span>
                  <span className="font-medium">
                    {e.value}{" "}
                    <span className="text-xs text-muted-foreground">
                      ({Math.round((e.value / machineTotalForPercent) * 100)}%)
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <h2 className="font-semibold mb-4">Machines par OS</h2>
          <div className="flex items-center gap-4">
            <div className="relative h-48 w-48">
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={osChartData}
                    dataKey="value"
                    innerRadius={56}
                    outerRadius={80}
                    paddingAngle={2}
                  >
                    {osChartData.map((e, i) => (
                      <Cell key={i} fill={e.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <DonutCenter total={totalMachines} label="Machines" />
            </div>
            <ul className="text-sm space-y-2 flex-1">
              {osChartData.map((e) => (
                <li key={e.name} className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: e.color }} />
                    {e.name}
                  </span>
                  <span className="font-medium">
                    {e.value}{" "}
                    <span className="text-xs text-muted-foreground">
                      ({Math.round((e.value / machineTotalForPercent) * 100)}%)
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">Patches par sévérité</h2>
            <a href="/patches" className="text-xs text-info hover:underline">
              Voir le détail
            </a>
          </div>
          <div className="h-48">
            <ResponsiveContainer>
              <BarChart
                data={severityChartData}
                margin={{ top: 20, right: 10, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={12} />
                <YAxis stroke="var(--muted-foreground)" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    background: "var(--card)",
                    border: "1px solid var(--border)",
                    borderRadius: 8,
                  }}
                />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  <LabelList
                    dataKey="value"
                    position="top"
                    fill="var(--foreground)"
                    fontSize={12}
                    fontWeight={600}
                  />
                  {severityChartData.map((e, i) => (
                    <Cell key={i} fill={e.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Executions + Activity */}
      <div className="grid gap-4 grid-cols-1 lg:grid-cols-3">
        <div className="rounded-xl border bg-card p-5 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">Dernières exécutions</h2>
            <a href="/executions" className="text-xs text-info hover:underline">
              Tout voir
            </a>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs uppercase text-muted-foreground border-b">
                <tr>
                  <th className="py-2 pr-3">Cible</th>
                  <th className="py-2 pr-3">Patch</th>
                  <th className="py-2 pr-3">Utilisateur</th>
                  <th className="py-2 pr-3">Date</th>
                  <th className="py-2 pr-3">Statut</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {executionRows.map((e, i) => (
                  <tr key={i} className="border-b last:border-0 hover:bg-muted/40">
                    <td className="py-2.5 pr-3">
                      <span className="inline-flex items-center gap-2">
                        <span
                          className={`inline-block h-2 w-2 rounded-full ${e.os === "win" ? "bg-info" : "bg-warning"}`}
                        />
                        {e.target}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-xs">{e.patch}</td>
                    <td className="py-2.5 pr-3 text-info">{e.user}</td>
                    <td className="py-2.5 pr-3 text-muted-foreground">{e.date}</td>
                    <td className="py-2.5 pr-3">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          e.status === "ok"
                            ? "bg-success/10 text-success"
                            : "bg-destructive/10 text-destructive"
                        }`}
                      >
                        {e.status === "ok" ? "Succès" : "Échec"}
                      </span>
                    </td>
                    <td className="py-2.5">
                      <button onClick={() => setSelectedExecutionId(e._id)} className="rounded p-1 hover:bg-muted">
                        <Eye className="h-4 w-4 text-info" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {selectedExecution ? (
            <div className="mt-4 rounded-lg border bg-muted/30 p-4 text-sm">
              <div className="font-semibold text-primary mb-2">
                Details execution - {selectedExecution.patch}
              </div>
              <dl className="grid gap-2 sm:grid-cols-2">
                <div><dt className="text-muted-foreground">Cible</dt><dd>{selectedExecution.target}</dd></div>
                <div><dt className="text-muted-foreground">Statut</dt><dd>{selectedExecution.status === "ok" ? "Succes" : "Echec"}</dd></div>
                <div><dt className="text-muted-foreground">Utilisateur</dt><dd>{selectedExecution.user}</dd></div>
                <div><dt className="text-muted-foreground">Duree</dt><dd>{selectedExecution.duration}</dd></div>
              </dl>
              <pre className="mt-3 max-h-32 overflow-auto rounded bg-zinc-950 p-3 text-xs text-zinc-100">
                {selectedExecution.log}
              </pre>
            </div>
          ) : null}
        </div>

        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <h2 className="font-semibold mb-4">Activité récente</h2>
          <ul className="space-y-3">
            {activityRows.map((a, i) => {
              const Icon = a.icon;
              return (
                <li key={i} className="flex items-start gap-3">
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted ${a.color}`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="flex-1 text-sm">
                    <div className="text-foreground">{a.text}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{a.time}</div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* Bottom stats: 5 cards on one row */}
      <div className="grid gap-4 grid-cols-1 md:grid-cols-2 xl:grid-cols-5">
        <div className="rounded-xl border bg-card p-5 shadow-sm flex flex-col items-center justify-center">
          <h3 className="text-sm font-medium text-muted-foreground mb-3">Conformité du parc</h3>
          <div className="relative h-32 w-32">
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={[{ v: 87 }, { v: 13 }]}
                  dataKey="v"
                  innerRadius={42}
                  outerRadius={56}
                  startAngle={90}
                  endAngle={-270}
                >
                  <Cell fill="var(--success)" />
                  <Cell fill="var(--muted)" />
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="text-xl font-bold text-success">87%</div>
              <div className="text-[10px] text-muted-foreground">Score global</div>
            </div>
          </div>
        </div>

        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <div className="text-sm text-muted-foreground">Patches installés (ce mois)</div>
          <div className="mt-1 text-3xl font-bold">{patchStatusValue("Installe")}</div>
          <div className="h-14 mt-2">
            <ResponsiveContainer>
              <LineChart data={trendData}>
                <Line
                  type="monotone"
                  dataKey="Patches appliqués"
                  stroke="var(--success)"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="text-xs text-muted-foreground">Depuis la base de donnees</div>
        </div>

        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <div className="text-sm text-muted-foreground">Vulnérabilités corrigées</div>
          <div className="mt-1 text-3xl font-bold">{patchStatusValue("Disponible")}</div>
          <div className="h-14 mt-2">
            <ResponsiveContainer>
              <LineChart data={trendData}>
                <Line
                  type="monotone"
                  dataKey="Conformes"
                  stroke="var(--info)"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="text-xs text-muted-foreground">Patches disponibles</div>
        </div>

        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <h3 className="text-sm font-medium mb-3 flex items-center gap-2">
            <ShieldHalf className="h-4 w-4 text-primary" />
            État Active Directory
          </h3>
          <ul className="space-y-2 text-sm">
            <li className="flex items-center justify-between">
              <span>AD</span>
              <span className="inline-flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-success" />
                Connecté
              </span>
            </li>
            <li className="flex items-center justify-between">
              <span>LDAPS</span>
              <span className="inline-flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-success" />
                Actif
              </span>
            </li>
            <li className="flex items-center justify-between">
              <span>OU sync.</span>
              <span className="font-semibold">12</span>
            </li>
            <li className="flex items-center justify-between">
              <span>Dernière sync</span>
              <span className="text-muted-foreground text-xs">8 min</span>
            </li>
          </ul>
        </div>

        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-sm font-medium text-muted-foreground">Tendance (30 j)</h3>
          </div>
          <div className="text-xs text-muted-foreground mb-2">Conformité & déploiements</div>
          <div className="h-28">
            <ResponsiveContainer>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="day" stroke="var(--muted-foreground)" fontSize={10} hide />
                <YAxis stroke="var(--muted-foreground)" fontSize={10} hide />
                <Tooltip
                  contentStyle={{
                    background: "var(--card)",
                    border: "1px solid var(--border)",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="Conformes"
                  stroke="var(--success)"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="Non conformes"
                  stroke="var(--destructive)"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="Patches appliqués"
                  stroke="var(--info)"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="flex gap-3 text-[10px] mt-2 flex-wrap">
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-success" />
              Conformes
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-destructive" />
              Non conf.
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-info" />
              Patches
            </span>
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="rounded-xl border bg-card p-5 shadow-sm">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {[
            { label: "Lancer un scan", Icon: Search, to: "/executions" },
            { label: "Lancer un patch", Icon: ArrowDownToLine, to: "/patches" },
            { label: "Gérer les approbations", Icon: ShieldCheck, to: "/approbations" },
            { label: "Voir les rapports", Icon: FileText, to: "/rapports" },
            // Export CSV: les pages supportent déjà l’export, on pointe vers une page “tabled”.
            { label: "Exporter en CSV", Icon: Download, to: "/patches" },
          ].map(({ label, Icon, to }) => (
            <button
              key={label}
              className="flex flex-col items-center justify-center gap-2 rounded-lg border border-transparent p-4 text-info hover:border-info/30 hover:bg-info/5 transition"
              onClick={() => {
                window.location.href = to;
              }}
            >
              <Icon className="h-6 w-6" />
              <span className="text-sm font-medium">{label}</span>
            </button>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
