import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FormEvent, useMemo, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Download, Eye, Plus, Search } from "lucide-react";
import { api, downloadCsv } from "@/lib/api/client";

export const Route = createFileRoute("/inventaire")({
  head: () => ({ meta: [{ title: "Inventaire - SecPatchOps" }] }),
  component: Page,
});

const badge = (value: string) =>
  value === "Conforme"
    ? "bg-success/10 text-success"
    : value === "Non conforme"
      ? "bg-destructive/10 text-destructive"
      : "bg-warning/10 text-warning";

function Page() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [osFamily, setOsFamily] = useState("");
  const [department, setDepartment] = useState("");
  const [adGroup, setAdGroup] = useState("");
  const [status, setStatus] = useState("");
  const [selectedMachineId, setSelectedMachineId] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    ip: "",
    os: "Windows 11",
    osFamily: "Windows",
    adGroup: "",
    department: "",
    type: "Poste client",
  });

  const query = useMemo(() => {
    const params = new URLSearchParams({ limit: "100" });
    if (search.trim()) params.set("search", search.trim());
    if (osFamily) params.set("osFamily", osFamily);
    if (department.trim()) params.set("department", department.trim());
    if (adGroup.trim()) params.set("adGroup", adGroup.trim());
    if (status) params.set("complianceStatus", status);
    return `?${params.toString()}`;
  }, [adGroup, department, osFamily, search, status]);

  const { data, isLoading } = useQuery({
    queryKey: ["machines", query],
    queryFn: () => api.machines(query),
    retry: 1,
  });

  const createMachine = useMutation({
    mutationFn: api.createMachine,
    onSuccess: () => {
      setForm({ name: "", ip: "", os: "Windows 11", osFamily: "Windows", adGroup: "", department: "", type: "Poste client" });
      queryClient.invalidateQueries({ queryKey: ["machines"] });
      queryClient.invalidateQueries({ queryKey: ["audit-logs"] });
    },
  });

  const rows = data?.items ?? [];
  const selectedMachine =
    rows.find((machine) => machine._id === selectedMachineId) ?? rows[0];
  const total = data?.pagination.total || rows.length;
  const windows = rows.filter((machine) => machine.osFamily === "Windows").length;
  const linux = rows.filter((machine) => machine.osFamily === "Linux").length;
  const servers = rows.filter((machine) => machine.type === "Serveur").length;
  const clients = rows.filter((machine) => machine.type === "Poste client").length;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    createMachine.mutate({
      ...form,
      complianceStatus: "En attente",
      complianceScore: 0,
    });
  };

  const csvRows = rows.map((machine) => ({
    name: machine.name,
    os: machine.os,
    ip: machine.ip,
    adGroup: machine.adGroup || "",
    department: machine.department || "",
    type: machine.type || "",
    complianceStatus: machine.complianceStatus,
    complianceScore: machine.complianceScore,
    lastScanAt: machine.lastScanAt || "",
  }));

  return (
    <AppShell title="1. INVENTAIRE">
      <div className="grid gap-4 grid-cols-2 md:grid-cols-5">
        <Kpi label="Total machines" value={total} />
        <Kpi label="Windows" value={windows} />
        <Kpi label="Linux" value={linux} />
        <Kpi label="Serveurs" value={servers} />
        <Kpi label="Postes clients" value={clients} />
      </div>

      <form onSubmit={submit} className="rounded-xl border bg-card p-4 shadow-sm">
        <div className="grid gap-3 md:grid-cols-4">
          <input className="rounded-md border bg-background px-3 py-2 text-sm" placeholder="Nom machine" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
          <input className="rounded-md border bg-background px-3 py-2 text-sm" placeholder="IP" value={form.ip} onChange={(event) => setForm({ ...form, ip: event.target.value })} required />
          <input className="rounded-md border bg-background px-3 py-2 text-sm" placeholder="OS" value={form.os} onChange={(event) => setForm({ ...form, os: event.target.value })} required />
          <select className="rounded-md border bg-background px-3 py-2 text-sm" value={form.osFamily} onChange={(event) => setForm({ ...form, osFamily: event.target.value })}>
            <option>Windows</option>
            <option>Linux</option>
            <option>Autres</option>
          </select>
          <input className="rounded-md border bg-background px-3 py-2 text-sm" placeholder="Groupe AD" value={form.adGroup} onChange={(event) => setForm({ ...form, adGroup: event.target.value })} />
          <input className="rounded-md border bg-background px-3 py-2 text-sm" placeholder="Departement" value={form.department} onChange={(event) => setForm({ ...form, department: event.target.value })} />
          <select className="rounded-md border bg-background px-3 py-2 text-sm" value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })}>
            <option>Poste client</option>
            <option>Serveur</option>
          </select>
          <button disabled={createMachine.isPending} className="inline-flex items-center justify-center gap-2 rounded-md bg-primary text-primary-foreground px-3 py-2 text-sm disabled:opacity-60">
            <Plus className="h-4 w-4" />
            Ajouter
          </button>
        </div>
      </form>

      <div className="rounded-xl border bg-card p-4 shadow-sm flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input className="w-full rounded-md border bg-background pl-9 pr-3 py-2 text-sm" placeholder="Rechercher..." value={search} onChange={(event) => setSearch(event.target.value)} />
        </div>
        <select className="rounded-md border bg-background px-3 py-2 text-sm" value={osFamily} onChange={(event) => setOsFamily(event.target.value)}>
          <option value="">OS</option>
          <option>Windows</option>
          <option>Linux</option>
          <option>Autres</option>
        </select>
        <input className="rounded-md border bg-background px-3 py-2 text-sm" placeholder="Groupe AD" value={adGroup} onChange={(event) => setAdGroup(event.target.value)} />
        <input className="rounded-md border bg-background px-3 py-2 text-sm" placeholder="Departement" value={department} onChange={(event) => setDepartment(event.target.value)} />
        <select className="rounded-md border bg-background px-3 py-2 text-sm" value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="">Statut</option>
          <option>Conforme</option>
          <option>Non conforme</option>
          <option>En attente</option>
        </select>
        <button onClick={() => downloadCsv("inventaire.csv", csvRows)} disabled={!rows.length} className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm hover:bg-muted disabled:opacity-60">
          <Download className="h-4 w-4" />
          CSV
        </button>
      </div>

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Nom</th>
              <th className="px-4 py-3">OS</th>
              <th className="px-4 py-3">IP</th>
              <th className="px-4 py-3">Groupe AD</th>
              <th className="px-4 py-3">Departement</th>
              <th className="px-4 py-3">Score</th>
              <th className="px-4 py-3">Dernier scan</th>
              <th className="px-4 py-3">Statut</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.length ? rows.map((machine) => (
              <tr key={machine._id} className="border-t hover:bg-muted/40">
                <td className="px-4 py-3 font-medium">{machine.name}</td>
                <td className="px-4 py-3 text-muted-foreground">{machine.os}</td>
                <td className="px-4 py-3 font-mono text-xs">{machine.ip}</td>
                <td className="px-4 py-3">{machine.adGroup || "-"}</td>
                <td className="px-4 py-3">{machine.department || "-"}</td>
                <td className="px-4 py-3 font-semibold">{machine.complianceScore}%</td>
                <td className="px-4 py-3 text-muted-foreground">{machine.lastScanAt ? new Date(machine.lastScanAt).toLocaleString("fr-FR") : "-"}</td>
                <td className="px-4 py-3"><span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${badge(machine.complianceStatus)}`}>{machine.complianceStatus}</span></td>
                <td className="px-4 py-3">
                  <button onClick={() => setSelectedMachineId(machine._id)} className="rounded p-1 hover:bg-muted">
                    <Eye className="h-4 w-4 text-info" />
                  </button>
                </td>
              </tr>
            )) : (
              <tr><td colSpan={9} className="px-4 py-6 text-sm text-muted-foreground">{isLoading ? "Chargement des machines..." : "Aucune machine dans la base de donnees."}</td></tr>
            )}
          </tbody>
        </table>
        <div className="px-4 py-3 border-t text-sm text-muted-foreground">
          Affichage de {rows.length ? 1 : 0} a {rows.length} sur {total} machines
        </div>
      </div>
      {selectedMachine ? (
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <h2 className="font-semibold text-primary mb-3">Details machine - {selectedMachine.name}</h2>
          <dl className="grid gap-3 text-sm md:grid-cols-4">
            <Info label="OS" value={`${selectedMachine.os} (${selectedMachine.osFamily})`} />
            <Info label="IP" value={selectedMachine.ip} />
            <Info label="Groupe AD" value={selectedMachine.adGroup || "-"} />
            <Info label="Departement" value={selectedMachine.department || "-"} />
            <Info label="Type" value={selectedMachine.type || "-"} />
            <Info label="Statut" value={selectedMachine.complianceStatus} />
            <Info label="Score" value={`${selectedMachine.complianceScore}%`} />
            <Info label="Dernier scan" value={selectedMachine.lastScanAt ? new Date(selectedMachine.lastScanAt).toLocaleString("fr-FR") : "-"} />
          </dl>
        </div>
      ) : null}
    </AppShell>
  );
}

function Kpi({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border bg-card p-4 shadow-sm">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 text-2xl font-bold text-primary">{value}</div>
    </div>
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
