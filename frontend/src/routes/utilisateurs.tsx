import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FormEvent, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Plus, UserCog } from "lucide-react";
import { api } from "@/lib/api/client";

export const Route = createFileRoute("/utilisateurs")({
  head: () => ({ meta: [{ title: "Utilisateurs - SecPatchOps" }] }),
  component: Page,
});

const roles = ["Administrateur", "Operateur", "Auditeur"];

function Page() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    login: "",
    email: "",
    password: "",
    role: "Operateur",
  });

  const { data, isLoading } = useQuery({
    queryKey: ["users"],
    queryFn: () => api.users("?limit=100"),
    retry: 1,
  });

  const createUser = useMutation({
    mutationFn: api.createUser,
    onSuccess: () => {
      setForm({ login: "", email: "", password: "", role: "Operateur" });
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });

  const updateUser = useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) => api.updateUser(id, { active }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["users"] }),
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    createUser.mutate(form);
  };

  const users = data?.items ?? [];

  return (
    <AppShell title="8. UTILISATEURS">
      <form onSubmit={submit} className="rounded-xl border bg-card p-4 shadow-sm">
        <div className="grid gap-3 md:grid-cols-5">
          <input className="rounded-md border bg-background px-3 py-2 text-sm" placeholder="Login" value={form.login} onChange={(event) => setForm({ ...form, login: event.target.value })} required />
          <input type="email" className="rounded-md border bg-background px-3 py-2 text-sm" placeholder="Email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
          <input type="password" className="rounded-md border bg-background px-3 py-2 text-sm" placeholder="Mot de passe" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required />
          <select className="rounded-md border bg-background px-3 py-2 text-sm" value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })}>
            {roles.map((role) => <option key={role}>{role}</option>)}
          </select>
          <button disabled={createUser.isPending} className="inline-flex items-center justify-center gap-2 rounded-md bg-primary text-primary-foreground px-3 py-2 text-sm shadow-sm hover:opacity-90 disabled:opacity-60">
            <Plus className="h-4 w-4" />
            Nouvel utilisateur
          </button>
        </div>
        {createUser.error ? <p className="mt-2 text-sm text-destructive">{createUser.error.message}</p> : null}
      </form>

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Utilisateur</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Derniere connexion</th>
              <th className="px-4 py-3">Statut</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {users.length ? users.map((user) => (
              <tr key={user._id} className="border-t hover:bg-muted/40">
                <td className="px-4 py-3 text-info font-medium">{user.login}</td>
                <td className="px-4 py-3">{user.role}</td>
                <td className="px-4 py-3 text-muted-foreground">{user.email}</td>
                <td className="px-4 py-3 text-muted-foreground">{user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString("fr-FR") : "-"}</td>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${user.active ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive"}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${user.active ? "bg-success" : "bg-destructive"}`} />
                    {user.active ? "Actif" : "Inactif"}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <button onClick={() => updateUser.mutate({ id: user._id, active: !user.active })} className="inline-flex items-center gap-2 rounded-md border px-2.5 py-1.5 text-xs hover:bg-muted">
                    <UserCog className="h-4 w-4" />
                    {user.active ? "Desactiver" : "Activer"}
                  </button>
                </td>
              </tr>
            )) : (
              <tr><td colSpan={6} className="px-4 py-6 text-sm text-muted-foreground">{isLoading ? "Chargement des utilisateurs..." : "Aucun utilisateur dans la base de donnees."}</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="space-y-3">
        <h2 className="font-semibold text-primary">Roles et permissions</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <RoleCard title="Administrateur" desc="Acces complet a toutes les fonctionnalites." />
          <RoleCard title="Operateur" desc="Peut executer et approuver des mises a jour." />
          <RoleCard title="Auditeur" desc="Lecture seule sur les rapports et l'inventaire." />
        </div>
      </div>
    </AppShell>
  );
}

function RoleCard({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="rounded-xl border bg-card p-5 shadow-sm">
      <div className="font-semibold text-primary">{title}</div>
      <p className="text-sm text-muted-foreground mt-1">{desc}</p>
    </div>
  );
}
