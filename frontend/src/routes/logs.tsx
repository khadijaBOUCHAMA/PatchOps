import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { AppShell } from "@/components/layout/AppShell";
import { Search, Calendar, Download } from "lucide-react";
import { api, downloadCsv } from "@/lib/api/client";
import { useMemo, useState } from "react";

export const Route = createFileRoute("/logs")({
  head: () => ({ meta: [{ title: "Logs d'audit - SecPatchOps" }] }),
  component: Page,
});

function Page() {
  const [search, setSearch] = useState("");
  const [user, setUser] = useState("");
  const [action, setAction] = useState("");

  const query = useMemo(() => {
    const params = new URLSearchParams({ limit: "100" });
    if (search.trim()) params.set("search", search.trim());
    if (user.trim()) params.set("user", user.trim());
    if (action.trim()) params.set("action", action.trim());
    return `?${params.toString()}`;
  }, [action, search, user]);

  const { data, isLoading } = useQuery({
    queryKey: ["audit-logs", query],
    queryFn: () => api.auditLogs(query),
    retry: 1,
  });

  const rows = data?.items.map((log) => ({
    date: new Date(log.createdAt).toLocaleString("fr-FR"),
    user: log.user,
    action: log.action,
    object: log.object,
    detail: log.detail || "-",
    ip: log.ip || "-",
  })) ?? [];

  return (
    <AppShell title="10. LOGS D'AUDIT">
      <div className="rounded-xl border bg-card p-4 shadow-sm flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input className="w-full rounded-md border bg-background pl-9 pr-3 py-2 text-sm" placeholder="Rechercher..." value={search} onChange={(event) => setSearch(event.target.value)} />
        </div>
        <input className="rounded-md border bg-background px-3 py-2 text-sm" placeholder="Utilisateur" value={user} onChange={(event) => setUser(event.target.value)} />
        <input className="rounded-md border bg-background px-3 py-2 text-sm" placeholder="Action" value={action} onChange={(event) => setAction(event.target.value)} />
        <div className="relative">
          <Calendar className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input type="date" className="rounded-md border bg-background pl-8 pr-3 py-2 text-sm" />
        </div>
        <button onClick={() => downloadCsv("logs-audit.csv", rows)} disabled={!rows.length} className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm hover:bg-muted disabled:opacity-60">
          <Download className="h-4 w-4" />
          Exporter
        </button>
      </div>

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Utilisateur</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Objet</th>
              <th className="px-4 py-3">Details</th>
              <th className="px-4 py-3">IP</th>
            </tr>
          </thead>
          <tbody>
            {rows.length ? rows.map((log) => (
              <tr key={`${log.date}-${log.user}-${log.object}`} className="border-t hover:bg-muted/40">
                <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{log.date}</td>
                <td className="px-4 py-3 text-info font-medium">{log.user}</td>
                <td className="px-4 py-3">{log.action}</td>
                <td className="px-4 py-3 text-info">{log.object}</td>
                <td className="px-4 py-3">{log.detail}</td>
                <td className="px-4 py-3 font-mono text-xs">{log.ip}</td>
              </tr>
            )) : (
              <tr><td colSpan={6} className="px-4 py-6 text-sm text-muted-foreground">{isLoading ? "Chargement des logs..." : "Aucun log dans la base de donnees."}</td></tr>
            )}
          </tbody>
        </table>
        <div className="px-4 py-3 border-t text-sm text-muted-foreground">
          Total: {data?.pagination.total ?? rows.length} logs
        </div>
      </div>
    </AppShell>
  );
}
