import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Search, Eye, PlayCircle, ShieldCheck, ShieldAlert, Clock, Download } from "lucide-react";
import { api, downloadCsv } from "@/lib/api/client";

export const Route = createFileRoute("/executions")({
  head: () => ({ meta: [{ title: "Executions - SecPatchOps" }] }),
  component: Page,
});

const statusClass = (status: string) =>
  status === "Succes"
    ? "bg-success/10 text-success"
    : status === "Echec"
      ? "bg-destructive/10 text-destructive"
      : "bg-info/10 text-info";

function Page() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const query = useMemo(() => {
    const params = new URLSearchParams({ limit: "100" });
    if (search.trim()) params.set("search", search.trim());
    if (status) params.set("status", status);
    return `?${params.toString()}`;
  }, [search, status]);

  const { data, isLoading } = useQuery({
    queryKey: ["executions", query],
    queryFn: () => api.executions(query),
    retry: 1,
  });

  const createExecution = useMutation({
    mutationFn: () => api.launchScan({ target: "Tout le parc", playbook: "scan_inventory.yml" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["executions"] });
      queryClient.invalidateQueries({ queryKey: ["machines"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["audit-logs"] });
    },
  });

  const rows = data?.items.map((execution) => ({
    _id: execution._id,
    id: execution.executionId,
    playbook: execution.playbook,
    target: execution.target,
    type: execution.type,
    status: execution.status,
    user: execution.launchedBy,
    date: execution.startedAt ? new Date(execution.startedAt).toLocaleString("fr-FR") : "-",
    dur: execution.duration || "-",
    log: execution.log || "",
  })) ?? [];

  const selected = rows.find((row) => row._id === selectedId) ?? rows[0];
  const successCount = rows.filter((execution) => execution.status === "Succes").length;
  const failureCount = rows.filter((execution) => execution.status === "Echec").length;

  const launchScan = () => {
    createExecution.mutate();
  };

  return (
    <AppShell title="4. EXECUTIONS">
      <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
        <Metric label="Executions aujourd'hui" value={rows.length} icon={PlayCircle} color="text-primary" />
        <Metric label="Reussies" value={successCount} icon={ShieldCheck} color="text-success" sub={`${rows.length ? Math.round((successCount / rows.length) * 100) : 0}%`} />
        <Metric label="Echecs" value={failureCount} icon={ShieldAlert} color="text-destructive" sub={`${rows.length ? Math.round((failureCount / rows.length) * 100) : 0}%`} />
        <Metric label="En cours" value={rows.filter((execution) => execution.status === "En cours").length} icon={Clock} color="text-primary" />
      </div>

      <div className="rounded-xl border bg-card p-4 shadow-sm flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input className="w-full rounded-md border bg-background pl-9 pr-3 py-2 text-sm" placeholder="Rechercher..." value={search} onChange={(event) => setSearch(event.target.value)} />
        </div>
        <select className="rounded-md border bg-background px-3 py-2 text-sm" value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="">Statut</option>
          <option value="Succes">Succes</option>
          <option value="Echec">Echec</option>
          <option value="En cours">En cours</option>
        </select>
        <button onClick={launchScan} className="inline-flex items-center gap-2 rounded-md bg-primary text-primary-foreground px-3 py-2 text-sm">
          <PlayCircle className="h-4 w-4" />
          Lancer scan
        </button>
        <button onClick={() => downloadCsv("executions.csv", rows)} disabled={!rows.length} className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm hover:bg-muted disabled:opacity-60">
          <Download className="h-4 w-4" />
          CSV
        </button>
      </div>

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Playbook</th>
              <th className="px-4 py-3">Cible</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Statut</th>
              <th className="px-4 py-3">Lance par</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Duree</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.length ? rows.map((execution) => (
              <tr key={execution._id} className={`border-t hover:bg-muted/40 ${selected?._id === execution._id ? "bg-muted/50" : ""}`}>
                <td className="px-4 py-3 font-mono text-xs">{execution.id}</td>
                <td className="px-4 py-3 font-mono text-xs">{execution.playbook}</td>
                <td className="px-4 py-3 text-info font-medium">{execution.target}</td>
                <td className="px-4 py-3">{execution.type}</td>
                <td className="px-4 py-3"><span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${statusClass(execution.status)}`}>{execution.status}</span></td>
                <td className="px-4 py-3 text-muted-foreground">{execution.user}</td>
                <td className="px-4 py-3 text-muted-foreground">{execution.date}</td>
                <td className="px-4 py-3 font-mono text-xs">{execution.dur}</td>
                <td className="px-4 py-3"><button onClick={() => setSelectedId(execution._id)} className="p-1 rounded hover:bg-muted"><Eye className="h-4 w-4 text-info" /></button></td>
              </tr>
            )) : (
              <tr><td colSpan={9} className="px-4 py-6 text-sm text-muted-foreground">{isLoading ? "Chargement des executions..." : "Aucune execution dans la base de donnees."}</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="rounded-xl border bg-card p-5 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-primary">Detail de l'execution {selected?.id ?? ""}</h2>
        </div>
        <pre className="bg-zinc-950 text-zinc-100 rounded-lg p-4 text-xs font-mono overflow-x-auto leading-relaxed">
          {selected?.log || "Aucun log detaille pour cette execution."}
        </pre>
      </div>
    </AppShell>
  );
}

function Metric({
  label,
  value,
  icon: Icon,
  color,
  sub,
}: {
  label: string;
  value: number;
  icon: typeof PlayCircle;
  color: string;
  sub?: string;
}) {
  return (
    <div className="rounded-xl border bg-card p-5 shadow-sm flex items-center justify-between">
      <div>
        <div className="text-xs text-muted-foreground">{label}</div>
        <div className={`text-3xl font-bold ${color}`}>{value}</div>
        {sub ? <div className={`text-xs ${color}`}>{sub}</div> : null}
      </div>
      <Icon className={`h-9 w-9 ${color}`} />
    </div>
  );
}
