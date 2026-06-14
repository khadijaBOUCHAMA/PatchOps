import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AppShell } from "@/components/layout/AppShell";
import { Plus, Save, ShieldHalf } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { api, Setting } from "@/lib/api/client";

export const Route = createFileRoute("/parametres")({
  head: () => ({ meta: [{ title: "Parametres - SecPatchOps" }] }),
  component: Page,
});

function Page() {
  const queryClient = useQueryClient();
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [newSetting, setNewSetting] = useState({ key: "", value: "", description: "" });

  const { data, isLoading } = useQuery({
    queryKey: ["settings"],
    queryFn: () => api.settings("?limit=100"),
    retry: 1,
  });

  const settings = data?.items ?? [];

  useEffect(() => {
    setDrafts(
      Object.fromEntries(settings.map((setting) => [setting._id, stringifyValue(setting.value)])),
    );
  }, [settings]);

  const createSetting = useMutation({
    mutationFn: api.createSetting,
    onSuccess: () => {
      setNewSetting({ key: "", value: "", description: "" });
      queryClient.invalidateQueries({ queryKey: ["settings"] });
    },
  });

  const updateSetting = useMutation({
    mutationFn: ({ id, body }: { id: string; body: Partial<Setting> }) => api.updateSetting(id, body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["settings"] }),
  });

  const submitNew = (event: FormEvent) => {
    event.preventDefault();
    createSetting.mutate({
      key: newSetting.key,
      value: parseValue(newSetting.value),
      description: newSetting.description,
    });
  };

  return (
    <AppShell title="9. PARAMETRES">
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border bg-card p-6 shadow-sm space-y-5">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-primary">
              <ShieldHalf className="h-8 w-8 text-primary-foreground" />
            </div>
            <div>
              <h2 className="font-semibold text-primary">Configuration plateforme</h2>
              <p className="text-sm text-muted-foreground">Toutes les valeurs viennent de la collection settings.</p>
            </div>
          </div>

          <div className="rounded-lg border overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-left text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Cle</th>
                  <th className="px-4 py-3">Valeur</th>
                  <th className="px-4 py-3">Description</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {settings.length ? settings.map((setting) => (
                  <tr key={setting._id} className="border-t">
                    <td className="px-4 py-3 font-mono text-xs">{setting.key}</td>
                    <td className="px-4 py-3">
                      <input className="w-full rounded-md border bg-background px-3 py-2 text-sm" value={drafts[setting._id] ?? ""} onChange={(event) => setDrafts({ ...drafts, [setting._id]: event.target.value })} />
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{setting.description || "-"}</td>
                    <td className="px-4 py-3 text-right">
                      <button onClick={() => updateSetting.mutate({ id: setting._id, body: { value: parseValue(drafts[setting._id]) } })} className="inline-flex items-center gap-2 rounded-md border px-2.5 py-1.5 text-xs hover:bg-muted">
                        <Save className="h-4 w-4" />
                        Enregistrer
                      </button>
                    </td>
                  </tr>
                )) : (
                  <tr><td colSpan={4} className="px-4 py-6 text-sm text-muted-foreground">{isLoading ? "Chargement des parametres..." : "Aucun parametre dans la base de donnees."}</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-xl border bg-card p-6 shadow-sm space-y-5">
          <h2 className="font-semibold text-primary">Ajouter un parametre</h2>
          <form onSubmit={submitNew} className="space-y-4">
            <div>
              <label className="text-xs font-medium text-muted-foreground">Cle</label>
              <input className="mt-1 w-full rounded-md border bg-background px-3 py-2 text-sm" value={newSetting.key} onChange={(event) => setNewSetting({ ...newSetting, key: event.target.value })} placeholder="patch.rebootWindow" required />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Valeur</label>
              <input className="mt-1 w-full rounded-md border bg-background px-3 py-2 text-sm" value={newSetting.value} onChange={(event) => setNewSetting({ ...newSetting, value: event.target.value })} placeholder="22:00-02:00" required />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Description</label>
              <textarea className="mt-1 w-full rounded-md border bg-background px-3 py-2 text-sm" value={newSetting.description} onChange={(event) => setNewSetting({ ...newSetting, description: event.target.value })} />
            </div>
            <button disabled={createSetting.isPending} className="inline-flex items-center gap-2 rounded-md bg-info text-info-foreground px-4 py-2 text-sm font-medium hover:opacity-90 disabled:opacity-60">
              <Plus className="h-4 w-4" />
              Ajouter
            </button>
          </form>
          {createSetting.error ? <p className="text-sm text-destructive">{createSetting.error.message}</p> : null}
        </section>
      </div>
    </AppShell>
  );
}

function stringifyValue(value: unknown) {
  return typeof value === "string" ? value : JSON.stringify(value);
}

function parseValue(value = "") {
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}
