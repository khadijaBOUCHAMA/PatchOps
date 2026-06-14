import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { AppShell } from "@/components/layout/AppShell";
import { api, downloadJson, ReportResponse } from "@/lib/api/client";
import { FileText, FileWarning, ShieldCheck } from "lucide-react";
import { Bar, BarChart, LabelList, ResponsiveContainer, XAxis, YAxis } from "recharts";
import { useState } from "react";

export const Route = createFileRoute("/rapports")({
  head: () => ({ meta: [{ title: "Rapports - SecPatchOps" }] }),
  component: Page,
});

const cards = [
  { key: "compliance", name: "Rapport conformite", Icon: FileText, color: "text-info" },
  { key: "patches", name: "Rapport patches", Icon: FileText, color: "text-purple-500" },
  { key: "executions", name: "Rapport securite", Icon: ShieldCheck, color: "text-warning" },
  { key: "audit", name: "Rapport audit", Icon: FileWarning, color: "text-destructive" },
] as const;

type ReportKey = (typeof cards)[number]["key"];

function Page() {
  const [lastReport, setLastReport] = useState<ReportResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const auditLogs = useQuery({
    queryKey: ["audit-logs", "reports"],
    queryFn: () => api.auditLogs("?limit=8&search=Generation rapport"),
    retry: 1,
  });

  const generate = async (type: ReportKey) => {
    setErrorMsg(null);
    try {
      const payload =
        type === "compliance" ? await api.reportCompliance() :
        type === "patches" ? await api.reportPatches() :
        type === "executions" ? await api.reportExecutions() :
        await api.reportAudit();
      setLastReport(payload);
      downloadJson(`rapport-${type}.json`, payload);
      await auditLogs.refetch();
    } catch (err) {
      setErrorMsg((err as Error).message || "Erreur lors de la generation");
    }
  };

  const chartRows =
    lastReport?.byStatus?.map((item) => ({ name: item._id, value: item.value })) ||
    lastReport?.bySeverity?.map((item) => ({ name: item._id, value: item.value })) ||
    lastReport?.statuses?.map((item) => ({ name: item._id, value: item.value })) ||
    [];

  return (
    <AppShell title="7. RAPPORTS">
      {errorMsg ? <div className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">{errorMsg}</div> : null}

      <div className="grid gap-4 grid-cols-1 md:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div key={card.key} className="rounded-xl border bg-card p-5 shadow-sm flex items-center gap-4">
            <card.Icon className={`h-10 w-10 ${card.color}`} />
            <div className="flex-1">
              <div className="font-medium text-sm">{card.name}</div>
              <button onClick={() => generate(card.key)} className="mt-2 rounded-md border border-info text-info px-3 py-1 text-xs hover:bg-info/10">
                Generer
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <h2 className="font-semibold mb-3">Rapports generes recemment</h2>
          <ul className="divide-y">
            {(auditLogs.data?.items ?? []).map((log) => (
              <li key={log._id} className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 text-info" />
                  <span className="text-sm text-info">{log.object}</span>
                </div>
                <span className="text-xs text-muted-foreground">{new Date(log.createdAt).toLocaleString("fr-FR")}</span>
              </li>
            ))}
            {!auditLogs.data?.items?.length ? <li className="py-4 text-sm text-muted-foreground">Aucun rapport genere pour le moment.</li> : null}
          </ul>
        </div>

        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <h2 className="font-semibold mb-3">Dernier rapport</h2>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="rounded-md border p-3">
              <div className="text-xs text-muted-foreground">Type</div>
              <div className="font-semibold">{lastReport?.type || "-"}</div>
            </div>
            <div className="rounded-md border p-3">
              <div className="text-xs text-muted-foreground">Total</div>
              <div className="font-semibold">{lastReport?.total ?? "-"}</div>
            </div>
          </div>
          <div className="h-56">
            <ResponsiveContainer>
              <BarChart data={chartRows} layout="vertical" margin={{ left: 10, right: 40 }}>
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="name" width={100} fontSize={11} stroke="var(--muted-foreground)" />
                <Bar dataKey="value" fill="var(--info)" radius={[0, 4, 4, 0]}>
                  <LabelList dataKey="value" position="right" fill="var(--foreground)" fontSize={11} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
