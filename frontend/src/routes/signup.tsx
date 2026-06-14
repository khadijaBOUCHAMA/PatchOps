import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ShieldHalf, Mail, Lock, User, UserPlus } from "lucide-react";
import { FormEvent, useState } from "react";
import { api } from "@/lib/api/client";
import { setStoredUser, setToken } from "@/lib/auth/token";

export const Route = createFileRoute("/signup")({
  head: () => ({ meta: [{ title: "Inscription - SecPatchOps" }] }),
  component: Page,
});

function Page() {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") || "");
    const confirm = String(form.get("confirm") || "");
    if (password !== confirm) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }
    setLoading(true);
    try {
      const res = await api.register({
        login: String(form.get("login") || ""),
        email: String(form.get("email") || ""),
        password,
        role: String(form.get("role") || "Auditeur"),
      });
      setToken(res.token);
      setStoredUser(res.user);
      navigate({ to: "/" });
    } catch (err) {
      setError((err as Error).message || "Erreur d'inscription");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6">
      <div className="w-full max-w-md rounded-2xl border bg-card p-8 shadow-lg">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary text-primary-foreground mb-3">
            <ShieldHalf className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">Creer un compte</h1>
          <p className="text-sm text-muted-foreground mt-1">Rejoignez la plateforme SecPatchOps</p>
        </div>

        <form className="space-y-4" onSubmit={submit}>
          <Field name="login" label="Login" icon={User} placeholder="jean.dupont" />
          <Field name="email" label="Email professionnel" icon={Mail} type="email" placeholder="jean.dupont@lab.local" />
          <div>
            <label className="text-sm font-medium text-foreground">Role</label>
            <select name="role" className="mt-1 w-full rounded-md border bg-background px-3 py-2 text-sm">
              <option>Auditeur</option>
              <option>Operateur</option>
              <option>Administrateur</option>
            </select>
          </div>
          <Field name="password" label="Mot de passe" icon={Lock} type="password" placeholder="Min. 8 caracteres" />
          <Field name="confirm" label="Confirmer le mot de passe" icon={Lock} type="password" placeholder="********" />

          {error ? <div className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</div> : null}

          <button disabled={loading} type="submit" className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-primary text-primary-foreground px-4 py-2.5 text-sm font-medium hover:opacity-90 disabled:opacity-60">
            <UserPlus className="h-4 w-4" /> Creer mon compte
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-muted-foreground">
          Deja inscrit ? <Link to="/login" className="text-info hover:underline font-medium">Se connecter</Link>
        </div>
      </div>
    </div>
  );
}

function Field({ label, name, type = "text", icon: Icon, placeholder }: any) {
  return (
    <div>
      <label className="text-sm font-medium text-foreground">{label}</label>
      <div className="mt-1 relative">
        <Icon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input name={name} type={type} required placeholder={placeholder} className="w-full rounded-md border bg-background pl-9 pr-3 py-2 text-sm" />
      </div>
    </div>
  );
}
