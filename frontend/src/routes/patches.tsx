import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FormEvent, useMemo, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { api, downloadCsv, Patch } from "@/lib/api/client";
import {
  Archive,
  Download,
  FileCheck,
  Package,
  Plus,
  Search,
  ShieldX,
  Trash2,
} from "lucide-react";
import {
  Bar,
  BarChart,
  Cell,
  LabelList,
  Pie,
  PieChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";

export const Route = createFileRoute("/patches")({
  head: () => ({ meta: [{ title: "Patches - SecPatchOps" }] }),
  component: Page,
});

const severityOptions = ["Critique", "Elevee", "Moyenne", "Faible"];
const statusOptions = ["Disponible", "Installe", "En attente", "Rejete"];
const osOptions = ["Windows", "Linux", "Autres"];

const emptyForm = {
  patchId: "",
  title: "",
  product: "",
  osFamily: "Windows",
  severity: "Moyenne",
  status: "Disponible",
  releaseDate: new Date().toISOString().slice(0, 10),
  affectedMachines: "0",
  requiresReboot: false,
};

type PatchForm = typeof emptyForm;

const severityColor = (value: string) =>
  value === "Critique"
    ? "bg-destructive/10 text-destructive"
    : value === "Elevee"
      ? "bg-orange-500/15 text-orange-600"
      : value === "Moyenne"
        ? "bg-warning/15 text-warning"
        : "bg-success/10 text-success";

const statusColor = (value: string) =>
  value === "Disponible"
    ? "bg-info/10 text-info"
    : value === "Installe"
      ? "bg-success/10 text-success"
      : value === "En attente"
        ? "bg-warning/15 text-warning"
        : "bg-destructive/10 text-destructive";

const chartColor = (name: string) =>
  name === "Critique"
    ? "var(--destructive)"
    : name === "Elevee"
      ? "oklch(0.62 0.18 40)"
      : name === "Moyenne"
        ? "var(--warning)"
        : "var(--success)";

function Page() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [severity, setSeverity] = useState("");
  const [osFamily, setOsFamily] = useState("");
  const [product, setProduct] = useState("");
  const [status, setStatus] = useState("");
  const [form, setForm] = useState<PatchForm>(emptyForm);

  const query = useMemo(() => {
    const params = new URLSearchParams({ limit: "100", sort: "-releaseDate,-createdAt" });
    if (search.trim()) params.set("search", search.trim());
    if (severity) params.set("severity", severity);
    if (osFamily) params.set("osFamily", osFamily);
    if (product) params.set("product", product);
    if (status) params.set("status", status);
    return `?${params.toString()}`;
  }, [osFamily, product, search, severity, status]);

  const patches = useQuery({
    queryKey: ["patches", query],
    queryFn: () => api.patches(query),
    retry: 1,
  });

  const stats = useQuery({
    queryKey: ["patch-stats"],
    queryFn: api.patchStats,
    retry: 1,
  });

  const refreshPatches = () => {
    queryClient.invalidateQueries({ queryKey: ["patches"] });
    queryClient.invalidateQueries({ queryKey: ["patch-stats"] });
  };

  const createPatch = useMutation({
    mutationFn: (body: Partial<Patch>) => api.createPatch(body),
    onSuccess: () => {
      setForm(emptyForm);
      refreshPatches();
    },
  });

  const updatePatch = useMutation({
    mutationFn: ({ id, body }: { id: string; body: Partial<Patch> }) => api.updatePatch(id, body),
    onSuccess: refreshPatches,
  });

  const deletePatch = useMutation({
    mutationFn: api.deletePatch,
    onSuccess: refreshPatches,
  });

  const items = patches.data?.items ?? [];
  const products = Array.from(new Set(items.map((patch) => patch.product).filter(Boolean))).sort();

  const bySeverity = severityOptions
    .map((name) => ({
      name,
      value: stats.data?.bySeverity.find((item) => item._id === name)?.value ?? 0,
      color: chartColor(name),
    }))
    .filter((item) => item.value > 0);

  const byStatus = statusOptions.map((name) => ({
    name,
    value: stats.data?.byStatus.find((item) => item._id === name)?.value ?? 0,
  }));

  const countStatus = (name: string) =>
    stats.data?.byStatus.find((item) => item._id === name)?.value ?? 0;

  const rows = items.map((patch) => ({
    id: patch.patchId,
    title: patch.title,
    product: patch.product,
    os: patch.osFamily,
    severity: patch.severity,
    date: patch.releaseDate ? new Date(patch.releaseDate).toLocaleDateString("fr-FR") : "-",
    status: patch.status,
    affectedMachines: patch.affectedMachines ?? 0,
    requiresReboot: patch.requiresReboot ? "Oui" : "Non",
  }));

  const submitPatch = (event: FormEvent) => {
    event.preventDefault();
    createPatch.mutate({
      ...form,
      affectedMachines: Number(form.affectedMachines) || 0,
      releaseDate: form.releaseDate,
    });
  };

  return (
    <AppShell title="3. PATCHES">
      <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
        <Kpi label="Patches disponibles" value={countStatus("Disponible")} icon={Package} color="text-info" />
        <Kpi label="Patches installes" value={countStatus("Installe")} icon={FileCheck} color="text-success" />
        <Kpi label="En attente" value={countStatus("En attente")} icon={Archive} color="text-warning" />
        <Kpi label="Rejetes" value={countStatus("Rejete")} icon={ShieldX} color="text-destructive" />
      </div>

      <form onSubmit={submitPatch} className="rounded-xl border bg-card p-4 shadow-sm">
        <div className="grid gap-3 md:grid-cols-4">
          <input className="rounded-md border bg-background px-3 py-2 text-sm" placeholder="ID patch" value={form.patchId} onChange={(event) => setForm({ ...form, patchId: event.target.value })} required />
          <input className="rounded-md border bg-background px-3 py-2 text-sm md:col-span-2" placeholder="Titre" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required />
          <input className="rounded-md border bg-background px-3 py-2 text-sm" placeholder="Produit" value={form.product} onChange={(event) => setForm({ ...form, product: event.target.value })} required />
          <select className="rounded-md border bg-background px-3 py-2 text-sm" value={form.osFamily} onChange={(event) => setForm({ ...form, osFamily: event.target.value })}>
            {osOptions.map((option) => <option key={option}>{option}</option>)}
          </select>
          <select className="rounded-md border bg-background px-3 py-2 text-sm" value={form.severity} onChange={(event) => setForm({ ...form, severity: event.target.value })}>
            {severityOptions.map((option) => <option key={option}>{option}</option>)}
          </select>
          <select className="rounded-md border bg-background px-3 py-2 text-sm" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
            {statusOptions.map((option) => <option key={option}>{option}</option>)}
          </select>
          <input type="date" className="rounded-md border bg-background px-3 py-2 text-sm" value={form.releaseDate} onChange={(event) => setForm({ ...form, releaseDate: event.target.value })} />
          <input type="number" min="0" className="rounded-md border bg-background px-3 py-2 text-sm" placeholder="Machines touchees" value={form.affectedMachines} onChange={(event) => setForm({ ...form, affectedMachines: event.target.value })} />
          <label className="flex items-center gap-2 rounded-md border px-3 py-2 text-sm">
            <input type="checkbox" checked={form.requiresReboot} onChange={(event) => setForm({ ...form, requiresReboot: event.target.checked })} />
            Redemarrage
          </label>
          <button disabled={createPatch.isPending} className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground disabled:opacity-60">
            <Plus className="h-4 w-4" />
            Ajouter
          </button>
        </div>
        {createPatch.error ? <p className="mt-2 text-sm text-destructive">{createPatch.error.message}</p> : null}
      </form>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          <div className="rounded-xl border bg-card p-4 shadow-sm flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input className="w-full rounded-md border bg-background pl-9 pr-3 py-2 text-sm" placeholder="Rechercher..." value={search} onChange={(event) => setSearch(event.target.value)} />
            </div>
            <Filter label="Severite" value={severity} options={severityOptions} onChange={setSeverity} />
            <Filter label="OS" value={osFamily} options={osOptions} onChange={setOsFamily} />
            <Filter label="Produit" value={product} options={products} onChange={setProduct} />
            <Filter label="Statut" value={status} options={statusOptions} onChange={setStatus} />
            <button type="button" onClick={() => downloadCsv("patches.csv", rows)} disabled={!rows.length} className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm hover:bg-muted disabled:opacity-60">
              <Download className="h-4 w-4" />
              CSV
            </button>
          </div>

          <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-left text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">ID Patch</th>
                  <th className="px-4 py-3">Titre</th>
                  <th className="px-4 py-3">Produit</th>
                  <th className="px-4 py-3">OS</th>
                  <th className="px-4 py-3">Severite</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Statut</th>
                  <th className="px-4 py-3">Machines</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {items.length ? (
                  items.map((patch) => (
                    <tr key={patch._id} className="border-t hover:bg-muted/40">
                      <td className="px-4 py-3 font-mono text-xs text-info">{patch.patchId}</td>
                      <td className="px-4 py-3 font-medium">{patch.title}</td>
                      <td className="px-4 py-3 text-muted-foreground">{patch.product}</td>
                      <td className="px-4 py-3">{patch.osFamily}</td>
                      <td className="px-4 py-3"><span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${severityColor(patch.severity)}`}>{patch.severity}</span></td>
                      <td className="px-4 py-3 text-muted-foreground">{patch.releaseDate ? new Date(patch.releaseDate).toLocaleDateString("fr-FR") : "-"}</td>
                      <td className="px-4 py-3">
                        <select className={`rounded-full border-0 px-2.5 py-0.5 text-xs font-medium ${statusColor(patch.status)}`} value={patch.status} onChange={(event) => updatePatch.mutate({ id: patch._id, body: { status: event.target.value } })}>
                          {statusOptions.map((option) => <option key={option}>{option}</option>)}
                        </select>
                      </td>
                      <td className="px-4 py-3">{patch.affectedMachines ?? 0}</td>
                      <td className="px-4 py-3 text-right">
                        <button type="button" title="Supprimer" onClick={() => deletePatch.mutate(patch._id)} className="rounded-md p-1.5 text-destructive hover:bg-destructive/10">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={9} className="px-4 py-6 text-sm text-muted-foreground">
                      {patches.isLoading ? "Chargement des patches..." : "Aucun patch trouve dans la base de donnees."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-xl border bg-card p-5 shadow-sm">
            <h2 className="font-semibold mb-3">Patches par severite</h2>
            <div className="flex items-center gap-3">
              <div className="h-40 w-40">
                <ResponsiveContainer>
                  <PieChart>
                    <Pie data={bySeverity} dataKey="value" innerRadius={42} outerRadius={64} paddingAngle={2}>
                      {bySeverity.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <ul className="text-xs space-y-1.5 flex-1">
                {bySeverity.map((entry) => {
                  const total = bySeverity.reduce((sum, item) => sum + item.value, 0) || 1;
                  return (
                    <li key={entry.name} className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full" style={{ background: entry.color }} />{entry.name}</span>
                      <span className="font-medium">{entry.value} <span className="text-muted-foreground">({((entry.value / total) * 100).toFixed(1)}%)</span></span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
          <div className="rounded-xl border bg-card p-5 shadow-sm">
            <h2 className="font-semibold mb-3">Statut des patches</h2>
            <div className="h-44">
              <ResponsiveContainer>
                <BarChart data={byStatus} layout="vertical" margin={{ left: 10, right: 40 }}>
                  <XAxis type="number" hide />
                  <YAxis type="category" dataKey="name" stroke="var(--muted-foreground)" fontSize={11} width={86} />
                  <Bar dataKey="value" fill="var(--info)" radius={[0, 4, 4, 0]}>
                    <LabelList dataKey="value" position="right" fill="var(--foreground)" fontSize={11} fontWeight={600} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

function Filter({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <select className="rounded-md border bg-background px-3 py-2 text-sm" value={value} onChange={(event) => onChange(event.target.value)}>
      <option value="">{label}</option>
      {options.map((option) => <option key={option} value={option}>{option}</option>)}
    </select>
  );
}

function Kpi({
  label,
  value,
  icon: Icon,
  color,
}: {
  label: string;
  value: number;
  icon: typeof Package;
  color: string;
}) {
  return (
    <div className="rounded-xl border bg-card p-5 shadow-sm flex items-center justify-between">
      <div>
        <div className="text-xs text-muted-foreground">{label}</div>
        <div className={`text-3xl font-bold ${color}`}>{value}</div>
      </div>
      <Icon className={`h-9 w-9 ${color}`} />
    </div>
  );
}
