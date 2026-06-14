import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { ShieldCheck, ShieldAlert, Clock, Eye, TrendingUp, Download } from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { api, downloadCsv } from "@/lib/api/client";

export const Route = createFileRoute("/conformite")({
  head: () => ({ meta: [{ title: "Conformité — SecPatchOps" }] }),
  component: Page,
});

const trend = Array.from({ length: 30 }, (_, i) => ({
  d: `${18 + i}`,
  Conformes: 70 + Math.round(Math.sin(i / 4) * 5 + i / 3),
  Patches: 50 + Math.round(Math.cos(i / 3) * 4 + i / 4),
}));
const osData = [
  { name: "Windows", value: 71, color: "var(--info)" },
  { name: "Linux", value: 29, color: "var(--destructive)" },
];
const machines = [
  {
    name: "WIN11-CLIENT",
    os: "Windows 11",
    score: 95,
    status: "Conforme",
    date: "16/05/2024 10:15",
  },
  {
    name: "SRV-AD01",
    os: "Windows Server 2019",
    score: 91,
    status: "Conforme",
    date: "16/05/2024 10:10",
  },
  {
    name: "LINUX-SRV01",
    os: "Ubuntu 22.04",
    score: 60,
    status: "Non conforme",
    date: "16/05/2024 10:05",
  },
  {
    name: "WIN10-PC-02",
    os: "Windows 10",
    score: 40,
    status: "Non conforme",
    date: "16/05/2024 09:55",
  },
  {
    name: "LINUX-SRV02",
    os: "CentOS 8",
    score: 80,
    status: "En attente",
    date: "16/05/2024 09:50",
  },
];
const badge = (s: string) =>
  s === "Conforme"
    ? "bg-success/10 text-success"
    : s === "Non conforme"
      ? "bg-destructive/10 text-destructive"
      : "bg-warning/10 text-warning";

function Page() {
  const [selectedMachineId, setSelectedMachineId] = useState<string | null>(null);
  const { data, isLoading } = useQuery({
    queryKey: ["machines", "compliance"],
    queryFn: () => api.machines("?limit=100"),
    retry: 1,
  });
  const rows =
    data?.items.map((m) => ({
        _id: m._id,
        name: m.name,
        os: m.os,
        osFamily: m.osFamily,
        ip: m.ip,
        department: m.department || "-",
        type: m.type || "-",
        score: m.complianceScore,
        status: m.complianceStatus,
        date: m.lastScanAt ? new Date(m.lastScanAt).toLocaleString("fr-FR") : "-",
      })) ?? [];
  const selectedMachine =
    rows.find((machine) => machine._id === selectedMachineId) ?? rows[0];
  const total = rows.length || 1;
  const conformes = rows.filter((m) => m.status === "Conforme").length;
  const pending = rows.filter((m) => m.status === "En attente").length;
  const nonConformes = rows.filter((m) => m.status === "Non conforme").length;
  const globalScore = Math.round(rows.reduce((sum, item) => sum + item.score, 0) / total);
  const osRows = data?.items.length
    ? ["Windows", "Linux"]
        .map((name) => ({
          name,
          value: Math.round(
            (data.items.filter((m) => m.osFamily === name && m.complianceStatus === "Conforme")
              .length /
              Math.max(data.items.filter((m) => m.osFamily === name).length, 1)) *
              100,
          ),
          color: name === "Windows" ? "var(--info)" : "var(--destructive)",
        }))
        .filter((item) => item.value >= 0)
    : [];

  return (
    <AppShell title="2. CONFORMITÉ">
      <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
        <div className="rounded-xl border bg-card p-5 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs text-muted-foreground">Conformes</div>
            <div className="text-3xl font-bold text-success">{conformes}</div>
            <div className="text-xs text-success">{Math.round((conformes / total) * 100)}%</div>
          </div>
          <ShieldCheck className="h-9 w-9 text-success" />
        </div>
        <div className="rounded-xl border bg-card p-5 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs text-muted-foreground">En attente</div>
            <div className="text-3xl font-bold text-warning">{pending}</div>
            <div className="text-xs text-warning">{Math.round((pending / total) * 100)}%</div>
          </div>
          <Clock className="h-9 w-9 text-warning" />
        </div>
        <div className="rounded-xl border bg-card p-5 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs text-muted-foreground">Non conformes</div>
            <div className="text-3xl font-bold text-destructive">{nonConformes}</div>
            <div className="text-xs text-destructive">
              {Math.round((nonConformes / total) * 100)}%
            </div>
          </div>
          <ShieldAlert className="h-9 w-9 text-destructive" />
        </div>
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <div className="text-xs text-muted-foreground">Score global</div>
          <div className="text-3xl font-bold text-success">{globalScore}%</div>
          <div className="text-xs text-success flex items-center gap-1">
            <TrendingUp className="h-3 w-3" />
            +5.3% vs mois dernier
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-xl border bg-card p-5 shadow-sm">
          <h2 className="font-semibold mb-3">Évolution de la conformité (30 derniers jours)</h2>
          <div className="h-64">
            <ResponsiveContainer>
              <LineChart data={trend}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="d" stroke="var(--muted-foreground)" fontSize={11} />
                <YAxis stroke="var(--muted-foreground)" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    background: "var(--card)",
                    border: "1px solid var(--border)",
                    borderRadius: 8,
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
                  dataKey="Patches"
                  stroke="var(--info)"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <h2 className="font-semibold mb-3">Conformité par OS</h2>
          <div className="flex items-center gap-3">
            <div className="h-40 w-40">
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={osRows}
                    dataKey="value"
                    innerRadius={42}
                    outerRadius={64}
                    paddingAngle={2}
                  >
                    {osRows.map((e, i) => (
                      <Cell key={i} fill={e.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="text-xs space-y-2 flex-1">
              {osRows.map((e) => (
                <li key={e.name} className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: e.color }} />
                    {e.name}
                  </span>
                  <span className="font-medium">{e.value}%</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Machine</th>
              <th className="px-4 py-3">OS</th>
              <th className="px-4 py-3">Score</th>
              <th className="px-4 py-3">Statut</th>
              <th className="px-4 py-3">Dernière évaluation</th>
              <th className="px-4 py-3">Détails</th>
            </tr>
          </thead>
          <tbody>
            {rows.length ? rows.map((m) => (
              <tr key={m.name} className="border-t hover:bg-muted/40">
                <td className="px-4 py-3 font-medium">{m.name}</td>
                <td className="px-4 py-3 text-muted-foreground">{m.os}</td>
                <td className="px-4 py-3 font-semibold">{m.score}%</td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${badge(m.status)}`}
                  >
                    {m.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-muted-foreground">{m.date}</td>
                <td className="px-4 py-3">
                  <button onClick={() => setSelectedMachineId(m._id)} className="rounded p-1 hover:bg-muted">
                    <Eye className="h-4 w-4 text-info" />
                  </button>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-sm text-muted-foreground">
                  {isLoading ? "Chargement de la conformite..." : "Aucune machine dans la base de donnees."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {selectedMachine ? (
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <h2 className="font-semibold text-primary mb-3">Details conformite - {selectedMachine.name}</h2>
          <dl className="grid gap-3 text-sm md:grid-cols-4">
            <Info label="OS" value={`${selectedMachine.os} (${selectedMachine.osFamily})`} />
            <Info label="IP" value={selectedMachine.ip} />
            <Info label="Departement" value={selectedMachine.department} />
            <Info label="Type" value={selectedMachine.type} />
            <Info label="Score" value={`${selectedMachine.score}%`} />
            <Info label="Statut" value={selectedMachine.status} />
            <Info label="Derniere evaluation" value={selectedMachine.date} />
            <Info label="Priorite" value={selectedMachine.score < 60 ? "Haute" : selectedMachine.score < 80 ? "Moyenne" : "Faible"} />
          </dl>
        </div>
      ) : null}
      <div className="flex justify-end">
        <button
          onClick={() => downloadCsv("conformite.csv", rows)}
          className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm hover:bg-muted"
        >
          <Download className="h-4 w-4" />
          Exporter CSV
        </button>
      </div>
    </AppShell>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border bg-muted/30 px-3 py-2">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  );
}
