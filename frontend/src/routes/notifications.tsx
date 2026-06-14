import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AppShell } from "@/components/layout/AppShell";
import { Bell, CheckCircle2, AlertTriangle, Info, ShieldAlert, Trash2 } from "lucide-react";
import { api, Notification } from "@/lib/api/client";
import { FormEvent, useState } from "react";

export const Route = createFileRoute("/notifications")({
  head: () => ({ meta: [{ title: "Notifications - SecPatchOps" }] }),
  component: Page,
});

const metaByLevel = {
  error: { icon: ShieldAlert, color: "text-destructive", bg: "bg-destructive/10" },
  warning: { icon: AlertTriangle, color: "text-warning", bg: "bg-warning/10" },
  success: { icon: CheckCircle2, color: "text-success", bg: "bg-success/10" },
  info: { icon: Info, color: "text-info", bg: "bg-info/10" },
};

function Page() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    title: "",
    message: "",
    level: "info" as Notification["level"],
    targetRole: "Tous" as Notification["targetRole"],
  });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { data, isLoading } = useQuery({
    queryKey: ["notifications"],
    queryFn: () => api.notifications("?limit=100"),
    retry: 1,
  });

  const updateNotification = useMutation({
    mutationFn: ({ id, body }: { id: string; body: Partial<Notification> }) => api.updateNotification(id, body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });

  const deleteNotification = useMutation({
    mutationFn: api.deleteNotification,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });

  const createNotification = useMutation({
    mutationFn: api.createNotification,
    onSuccess: () => {
      setForm({ title: "", message: "", level: "info", targetRole: "Tous" });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });

  const notifications = data?.items ?? [];
  const selected = notifications.find((item) => item._id === selectedId) ?? notifications[0];
  const unread = notifications.filter((item) => !item.read).length;

  const markAllRead = () => {
    notifications.filter((item) => !item.read).forEach((item) => {
      updateNotification.mutate({ id: item._id, body: { read: true } });
    });
  };

  const clearAll = () => {
    notifications.forEach((item) => deleteNotification.mutate(item._id));
  };

  const submitNotification = (event: FormEvent) => {
    event.preventDefault();
    createNotification.mutate(form);
  };

  return (
    <AppShell title="Notifications">
      <form onSubmit={submitNotification} className="rounded-xl border bg-card p-4 shadow-sm">
        <div className="grid gap-3 md:grid-cols-5">
          <input className="rounded-md border bg-background px-3 py-2 text-sm" placeholder="Titre" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required />
          <input className="rounded-md border bg-background px-3 py-2 text-sm md:col-span-2" placeholder="Message" value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} required />
          <select className="rounded-md border bg-background px-3 py-2 text-sm" value={form.level} onChange={(event) => setForm({ ...form, level: event.target.value as Notification["level"] })}>
            <option value="info">Info</option>
            <option value="success">Succes</option>
            <option value="warning">Alerte</option>
            <option value="error">Critique</option>
          </select>
          <select className="rounded-md border bg-background px-3 py-2 text-sm" value={form.targetRole} onChange={(event) => setForm({ ...form, targetRole: event.target.value as Notification["targetRole"] })}>
            <option>Tous</option>
            <option>Administrateur</option>
            <option>Operateur</option>
            <option>Auditeur</option>
          </select>
          <button disabled={createNotification.isPending} className="rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground disabled:opacity-60 md:col-start-5">
            Envoyer
          </button>
        </div>
      </form>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Bell className="h-5 w-5 text-primary" />
          <p className="text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">{unread}</span> non lues sur {notifications.length}
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={markAllRead} disabled={!unread} className="rounded-md border px-3 py-1.5 text-sm hover:bg-muted disabled:opacity-60">
            Tout marquer comme lu
          </button>
          <button onClick={clearAll} disabled={!notifications.length} className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm text-destructive hover:bg-destructive/10 disabled:opacity-60">
            <Trash2 className="h-4 w-4" /> Vider
          </button>
        </div>
      </div>

      <div className="rounded-xl border bg-card shadow-sm divide-y">
        {notifications.length ? notifications.map((notification) => {
          const meta = metaByLevel[notification.level];
          const Icon = meta.icon;
          return (
            <div key={notification._id} className={`flex items-start gap-4 p-4 ${!notification.read ? "bg-info/[0.03]" : ""}`}>
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${meta.bg} ${meta.color}`}>
                <Icon className="h-5 w-5" />
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-medium text-foreground">{notification.title}</h3>
                  {!notification.read && <span className="h-2 w-2 rounded-full bg-info" />}
                </div>
                <p className="text-sm text-muted-foreground mt-0.5">{notification.message}</p>
                <p className="text-xs text-muted-foreground mt-1">{new Date(notification.createdAt).toLocaleString("fr-FR")}</p>
              </div>
              <button onClick={() => updateNotification.mutate({ id: notification._id, body: { read: !notification.read } })} className="text-xs text-info hover:underline shrink-0">
                {notification.read ? "Non lu" : "Lu"}
              </button>
              <button onClick={() => setSelectedId(notification._id)} className="text-xs text-info hover:underline shrink-0">Voir detail</button>
            </div>
          );
        }) : (
          <div className="p-6 text-sm text-muted-foreground">{isLoading ? "Chargement des notifications..." : "Aucune notification dans la base de donnees."}</div>
        )}
      </div>
      {selected ? (
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <h2 className="font-semibold text-primary mb-3">Detail notification - {selected.title}</h2>
          <dl className="grid gap-3 text-sm md:grid-cols-4">
            <InfoItem label="Titre" value={selected.title} />
            <InfoItem label="Niveau" value={selected.level} />
            <InfoItem label="Cible" value={selected.targetRole || "Tous"} />
            <InfoItem label="Statut" value={selected.read ? "Lue" : "Non lue"} />
            <div className="rounded-md border bg-muted/30 px-3 py-2 md:col-span-4">
              <dt className="text-xs text-muted-foreground">Message</dt>
              <dd className="font-medium">{selected.message}</dd>
            </div>
            <InfoItem label="Date" value={new Date(selected.createdAt).toLocaleString("fr-FR")} />
          </dl>
        </div>
      ) : null}
    </AppShell>
  );
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border bg-muted/30 px-3 py-2">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  );
}
