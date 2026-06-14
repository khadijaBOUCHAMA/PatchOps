import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AppShell } from "@/components/layout/AppShell";
import { CheckCircle2, RefreshCw, XCircle } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { api } from "@/lib/api/client";

export const Route = createFileRoute("/connexion-ad")({
  head: () => ({ meta: [{ title: "Connexion Active Directory - SecPatchOps" }] }),
  component: Page,
});

const colors = ["var(--primary)", "var(--info)", "var(--warning)", "var(--success)", "var(--destructive)"];

function Page() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["ad"],
    queryFn: api.ad,
    retry: 1,
  });

  const sync = useMutation({
    mutationFn: api.syncAd,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["ad"] }),
  });

  const ad = data?.item;
  const ous = (ad?.ous ?? []).map((ou, index) => ({
    name: ou.name,
    value: ou.machines,
    color: colors[index % colors.length],
  }));
  const total = ous.reduce((sum, item) => sum + item.value, 0) || 1;
  const connected = ad?.status === "Connecte";

  return (
    <AppShell title="11. CONNEXION ACTIVE DIRECTORY">
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-xl border bg-card p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className={`flex h-10 w-10 items-center justify-center rounded-full ${connected ? "bg-success" : "bg-destructive"}`}>
              {connected ? <CheckCircle2 className="h-6 w-6 text-white" /> : <XCircle className="h-6 w-6 text-white" />}
            </div>
            <div className={`text-2xl font-bold ${connected ? "text-success" : "text-destructive"}`}>
              {ad?.status ?? (isLoading ? "Chargement" : "Non connecte")}
            </div>
          </div>
          <dl className="space-y-3 text-sm">
            <InfoRow label="Controleur de domaine" value={ad?.domainController || "-"} />
            <InfoRow label="Protocole" value={`${ad?.protocol || "-"} (${ad?.port || "-"})`} />
            <InfoRow label="Derniere synchronisation" value={ad?.lastSyncAt ? new Date(ad.lastSyncAt).toLocaleString("fr-FR") : "-"} />
          </dl>
          <button onClick={() => sync.mutate()} disabled={sync.isPending || !ad} className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-info text-info-foreground px-3 py-2 text-sm font-medium hover:opacity-90 disabled:opacity-60">
            <RefreshCw className={`h-4 w-4 ${sync.isPending ? "animate-spin" : ""}`} />
            Synchroniser maintenant
          </button>
        </div>

        <div className="lg:col-span-2 space-y-4">
          <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
            <Metric label="Utilisateurs" value={ad?.users ?? 0} />
            <Metric label="Groupes" value={ad?.groups ?? 0} />
            <Metric label="Ordinateurs" value={ad?.computers ?? 0} />
            <Metric label="OU synchronisees" value={ad?.syncedOus ?? 0} />
          </div>

          <div className="rounded-xl border bg-card p-5 shadow-sm">
            <h2 className="font-semibold mb-3">Organisation Units (OU)</h2>
            <div className="grid gap-3 grid-cols-2">
              {ous.length ? ous.map((ou) => (
                <div key={ou.name} className="flex items-center justify-between rounded-md border bg-muted/30 px-3 py-2 text-sm">
                  <span className="font-medium">{ou.name}</span>
                  <span className="text-muted-foreground">{ou.value} machines</span>
                </div>
              )) : (
                <div className="col-span-2 text-sm text-muted-foreground">Aucune OU synchronisee dans la base.</div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border bg-card p-5 shadow-sm">
        <h2 className="font-semibold mb-4">Machines par OU</h2>
        <div className="flex items-center gap-6">
          <div className="h-56 w-56">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={ous} dataKey="value" innerRadius={56} outerRadius={88} paddingAngle={2}>
                  {ous.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="text-sm space-y-2 flex-1 max-w-xs">
            {ous.map((entry) => (
              <li key={entry.name} className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: entry.color }} />
                  {entry.name}
                </span>
                <span className="font-medium">{entry.value} <span className="text-xs text-muted-foreground">({((entry.value / total) * 100).toFixed(1)}%)</span></span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </AppShell>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium text-right">{value}</dd>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border bg-card p-4 shadow-sm">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="text-2xl font-bold text-primary">{value}</div>
    </div>
  );
}
