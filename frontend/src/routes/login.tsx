import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldHalf, Mail, Lock, LogIn } from "lucide-react";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Connexion — SecPatchOps" }] }),
  component: Page,
});

import { useState } from "react";
import { api } from "@/lib/api/client";
import { setStoredUser, setToken } from "@/lib/auth/token";
import { useNavigate } from "@tanstack/react-router";

function Page() {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6">
      <div className="w-full max-w-md rounded-2xl border bg-card p-8 shadow-lg">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary text-primary-foreground mb-3">
            <ShieldHalf className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">SecPatchOps</h1>
          <p className="text-sm text-muted-foreground mt-1">Connectez-vous à votre console</p>
        </div>

        <form
          className="space-y-4"
          onSubmit={async (e) => {
            e.preventDefault();
            setError(null);

            const form = e.currentTarget;
            const formData = new FormData(form);
            const login = String(formData.get("login") ?? "");
            const password = String(formData.get("password") ?? "");

            try {
              const res = await api.login({ login, password });
              setToken(res.token);
              setStoredUser(res.user);
              navigate({ to: "/" });
            } catch (err) {
              setError((err as Error).message ?? "Erreur de connexion");
            }
          }}
        >
          <div>
            <label className="text-sm font-medium text-foreground">Identifiant</label>
            <div className="mt-1 relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                name="login"
                type="text"
                required
                defaultValue="admin.lab.local"
                className="w-full rounded-md border bg-background pl-9 pr-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-foreground">Mot de passe</label>
            <div className="mt-1 relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                name="password"
                type="password"
                required
                placeholder="••••••••"
                className="w-full rounded-md border bg-background pl-9 pr-3 py-2 text-sm"
              />
            </div>
          </div>
          <div className="flex items-center justify-between text-sm">
            <label className="inline-flex items-center gap-2">
              <input type="checkbox" className="rounded" /> Se souvenir de moi
            </label>
            <a href="#" className="text-info hover:underline">
              Mot de passe oublié ?
            </a>
          </div>
          {error ? (
            <div className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-primary text-primary-foreground px-4 py-2.5 text-sm font-medium hover:opacity-90"
          >
            <LogIn className="h-4 w-4" /> Se connecter
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-muted-foreground">
          Pas encore de compte ?{" "}
          <Link to="/signup" className="text-info hover:underline font-medium">
            Créer un compte
          </Link>
        </div>
        <p className="mt-6 text-center text-xs text-muted-foreground">© 2024 SecPatchOps</p>
      </div>
    </div>
  );
}
