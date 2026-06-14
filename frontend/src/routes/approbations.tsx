import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AppShell } from "@/components/layout/AppShell";
import { Check, X, Clock, UserCog, CalendarClock } from "lucide-react";
import { api } from "@/lib/api/client";

export const Route = createFileRoute("/approbations")({
  head: () => ({ meta: [{ title: "Approbations — SecPatchOps" }] }),
  component: Page,
});

const approvalStatuses = {
  pending: "En attente" as const,
  approved: "Approuve" as const,
  rejected: "Refuse" as const,
  reported: "Reporte" as const,
};

type ApprovalStatus = (typeof approvalStatuses)[keyof typeof approvalStatuses];

const sevColor = (s: string) =>
  s === "Critique"
    ? "bg-destructive/10 text-destructive"
    : s === "Elevee"
      ? "bg-orange-500/15 text-orange-600"
      : "bg-warning/15 text-warning";

function Page() {
  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryKey: ["approvals"],
    queryFn: () => api.approvals("?limit=100"),
    retry: 1,
  });

  const rows = data?.items ?? [];

  const counts = {
    pending: rows.filter((x) => x.status === approvalStatuses.pending).length,
    approved: rows.filter((x) => x.status === approvalStatuses.approved).length,
    rejected: rows.filter((x) => x.status === approvalStatuses.rejected).length,
    reported: rows.filter((x) => x.status === approvalStatuses.reported).length,
  };

  const [toast, setToast] = useState<string | null>(null);

  const toastEl = toast ? (
    <div className="mb-4 rounded-md border border-success/40 bg-success/10 px-3 py-2 text-sm text-success">
      {toast}
    </div>
  ) : null;

  const decide = useMutation({
    mutationFn: ({ id, status }: { id: string; status: ApprovalStatus }) =>
      api.decideApproval(id, {
        status,
      }),
    onSuccess: () => {
      setToast("Décision enregistrée. Log de succès en audit.");
      queryClient.invalidateQueries({ queryKey: ["approvals"] });
    },
    onError: (err) => {
      setToast((err as Error).message || "Erreur lors de la décision");
    },
  });

  const [selId, setSelId] = useState<string | null>(null);
  const sel = rows.find((r) => r._id === selId) ?? rows[0];
  const machines = useQuery({
    queryKey: ["approval-machines", sel?._id],
    queryFn: () => api.approvalMachines(sel!._id),
    enabled: Boolean(sel?._id),
    retry: 1,
  });

  return (
    <AppShell title="5. APPROBATIONS">
      {toastEl}
      <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
        <div className="rounded-xl border bg-card p-5 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs text-muted-foreground">En attente d'approbation</div>
            <div className="text-3xl font-bold text-warning">{counts.pending}</div>
          </div>
          <UserCog className="h-9 w-9 text-warning" />
        </div>
        <div className="rounded-xl border bg-card p-5 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs text-muted-foreground">Approuvés</div>
            <div className="text-3xl font-bold text-success">{counts.approved}</div>
          </div>
          <Check className="h-9 w-9 text-success" />
        </div>
        <div className="rounded-xl border bg-card p-5 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs text-muted-foreground">Refusés</div>
            <div className="text-3xl font-bold text-destructive">{counts.rejected}</div>
          </div>
          <X className="h-9 w-9 text-destructive" />
        </div>
        <div className="rounded-xl border bg-card p-5 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs text-muted-foreground">Reportés</div>
            <div className="text-3xl font-bold text-warning">{counts.reported}</div>
          </div>
          <CalendarClock className="h-9 w-9 text-warning" />
        </div>
      </div>

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-3">ID Patch</th>
              <th className="px-4 py-3">Titre</th>
              <th className="px-4 py-3">Sévérité</th>
              <th className="px-4 py-3">Produit</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr
                key={p._id}
                className={`border-t hover:bg-muted/40 cursor-pointer ${sel?._id === p._id ? "bg-muted/60" : ""}`}
                onClick={() => setSelId(p._id)}
              >
                <td className="px-4 py-3 font-mono text-xs text-info">{p.patchId}</td>
                <td className="px-4 py-3 font-medium">{p.title}</td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${sevColor(p.severity)}`}
                  >
                    {p.severity}
                  </span>
                </td>
                <td className="px-4 py-3 text-muted-foreground">{p.product ?? "-"}</td>
                <td className="px-4 py-3 text-muted-foreground">
                  {p.releaseDate ? new Date(p.releaseDate).toLocaleDateString("fr-FR") : "-"}
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button
                      className="inline-flex items-center gap-1 rounded-md border border-success text-success px-2.5 py-1 text-xs hover:bg-success/10"
                      onClick={() =>
                        decide.mutate({
                          id: p._id,
                          status: approvalStatuses.approved,
                        })
                      }
                    >
                      <Check className="h-3 w-3" />
                      Approuver
                    </button>
                    <button
                      className="inline-flex items-center gap-1 rounded-md border border-destructive text-destructive px-2.5 py-1 text-xs hover:bg-destructive/10"
                      onClick={() =>
                        decide.mutate({
                          id: p._id,
                          status: approvalStatuses.rejected,
                        })
                      }
                    >
                      <X className="h-3 w-3" />
                      Refuser
                    </button>
                    <button
                      className="inline-flex items-center gap-1 rounded-md border border-warning text-warning px-2.5 py-1 text-xs hover:bg-warning/10"
                      onClick={() =>
                        decide.mutate({
                          id: p._id,
                          status: approvalStatuses.reported,
                        })
                      }
                    >
                      <Clock className="h-3 w-3" />
                      Reporter
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {!rows.length ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-sm text-muted-foreground">
                  Backend non disponible ou aucune donnée.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-xl border bg-muted/30 p-5">
          <h3 className="font-semibold mb-3 text-primary">
            Détails du patch sélectionné — {sel?.patchId ?? "-"}
          </h3>
          <dl className="grid grid-cols-2 gap-y-2 text-sm">
            <dt className="text-muted-foreground">Sévérité</dt>
            <dd>{sel?.severity ?? "-"}</dd>
            <dt className="text-muted-foreground">Produit</dt>
            <dd>{sel?.product ?? "-"}</dd>
            <dt className="text-muted-foreground">Date de sortie</dt>
            <dd>
              {sel?.releaseDate ? new Date(sel.releaseDate).toLocaleDateString("fr-FR") : "-"}
            </dd>
            <dt className="text-muted-foreground col-span-2">Description</dt>
            <dd className="col-span-2">{sel?.description ?? "-"}</dd>
          </dl>
        </div>
        <div className="rounded-xl border bg-muted/30 p-5">
          <h3 className="text-sm font-medium text-muted-foreground">Machines concernees</h3>
          <div className="text-4xl font-bold text-info mt-2">{sel?.affectedMachines ?? "-"}</div>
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


