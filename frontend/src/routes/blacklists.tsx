import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FormEvent, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Plus, Trash2 } from "lucide-react";
import { api } from "@/lib/api/client";

export const Route = createFileRoute("/blacklists")({
  head: () => ({ meta: [{ title: "Blacklist - SecPatchOps" }] }),
  component: Page,
});

function Page() {
  const queryClient = useQueryClient();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [form, setForm] = useState({
    patchId: "",
    title: "",
    reason: "",
    description: "",
    addedBy: "admin",
    impactedMachines: "0",
  });

  const { data, isLoading } = useQuery({
    queryKey: ["blacklists"],
    queryFn: () => api.blacklists("?limit=100"),
    retry: 1,
  });

  const rows = data?.items ?? [];
  const selected = rows.find((row) => row._id === selectedId) ?? rows[0];

  const machines = useQuery({
    queryKey: ["blacklist-machines", selected?._id],
    queryFn: () => api.blacklistMachines(selected!._id),
    enabled: Boolean(selected?._id),
    retry: 1,
  });

  const createMutation = useMutation({
    mutationFn: api.createBlacklist,
    onSuccess: () => {
      setForm({ patchId: "", title: "", reason: "", description: "", addedBy: "admin", impactedMachines: "0" });
      queryClient.invalidateQueries({ queryKey: ["blacklists"] });
      queryClient.invalidateQueries({ queryKey: ["audit-logs"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.deleteBlacklist(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["blacklists"] }),
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    createMutation.mutate({ ...form, impactedMachines: Number(form.impactedMachines) || 0 });
  };

  return (
    <AppShell title="6. BLACKLIST">
      <form onSubmit={submit} className="rounded-xl border bg-card p-4 shadow-sm">
        <div className="grid gap-3 md:grid-cols-5">
          <input className="rounded-md border bg-background px-3 py-2 text-sm" placeholder="ID Patch" value={form.patchId} onChange={(event) => setForm({ ...form, patchId: event.target.value })} required />
          <input className="rounded-md border bg-background px-3 py-2 text-sm" placeholder="Titre" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required />
          <input className="rounded-md border bg-background px-3 py-2 text-sm" placeholder="Motif" value={form.reason} onChange={(event) => setForm({ ...form, reason: event.target.value })} required />
          <input type="number" min="0" className="rounded-md border bg-background px-3 py-2 text-sm" placeholder="Machines impactees" value={form.impactedMachines} onChange={(event) => setForm({ ...form, impactedMachines: event.target.value })} />
          <button disabled={createMutation.isPending} className="inline-flex items-center justify-center gap-2 rounded-md bg-primary text-primary-foreground px-3 py-2 text-sm disabled:opacity-60">
            <Plus className="h-4 w-4" />
            Ajouter
          </button>
        </div>
        <textarea className="mt-3 w-full rounded-md border bg-background px-3 py-2 text-sm" placeholder="Description" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
      </form>

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-3">ID Patch</th>
              <th className="px-4 py-3">Titre</th>
              <th className="px-4 py-3">Motif</th>
              <th className="px-4 py-3">Ajoute par</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {rows.length ? rows.map((entry) => (
              <tr key={entry._id} onClick={() => setSelectedId(entry._id)} className={`border-t hover:bg-muted/40 cursor-pointer ${selected?._id === entry._id ? "bg-muted/50" : ""}`}>
                <td className="px-4 py-3 font-mono text-xs text-info">{entry.patchId}</td>
                <td className="px-4 py-3 font-medium">{entry.title}</td>
                <td className="px-4 py-3 text-muted-foreground">{entry.reason}</td>
                <td className="px-4 py-3 text-info">{entry.addedBy}</td>
                <td className="px-4 py-3 text-muted-foreground">{entry.createdAt ? new Date(entry.createdAt).toLocaleDateString("fr-FR") : "-"}</td>
                <td className="px-4 py-3">
                  <button className="p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-destructive" onClick={(event) => { event.stopPropagation(); deleteMutation.mutate(entry._id); }}>
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            )) : (
              <tr><td colSpan={6} className="px-4 py-6 text-sm text-muted-foreground">{isLoading ? "Chargement..." : "Aucune entree blacklist dans la base."}</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-xl border bg-muted/30 p-5">
          <h3 className="font-semibold mb-3 text-primary">Details - {selected?.patchId ?? "-"}</h3>
          <dl className="grid grid-cols-2 gap-y-2 text-sm">
            <dt className="text-muted-foreground">Motif</dt><dd>{selected?.reason ?? "-"}</dd>
            <dt className="text-muted-foreground">Ajoute par</dt><dd>{selected?.addedBy ?? "-"}</dd>
            <dt className="text-muted-foreground col-span-2">Description</dt><dd className="col-span-2">{selected?.description ?? "-"}</dd>
          </dl>
        </div>
        <div className="rounded-xl border bg-muted/30 p-5">
          <h3 className="text-sm font-medium text-muted-foreground">Machines impactees</h3>
          <div className="text-4xl font-bold text-info mt-2">{selected?.impactedMachines ?? 0}</div>
          <div className="mt-3 max-h-48 overflow-auto space-y-2">
            {(machines.data?.items ?? []).map((machine) => (
              <div key={machine._id} className="rounded-md border bg-background px-3 py-2 text-xs">
                <div className="font-medium">{machine.name}</div>
                <div className="text-muted-foreground">{machine.ip} - {machine.complianceStatus}</div>
              </div>
            ))}
            {!machines.data?.items?.length ? <div className="text-sm text-muted-foreground">Aucune machine trouvee.</div> : null}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
