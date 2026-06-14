import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Server,
  ShieldCheck,
  Package,
  PlayCircle,
  CheckSquare,
  Ban,
  FileBarChart2,
  Users,
  Settings,
  ScrollText,
  ShieldHalf,
  Network,
  LogOut,
} from "lucide-react";

const items = [
  { to: "/", label: "Tableau de bord", icon: LayoutDashboard },
  { to: "/inventaire", label: "1. Inventaire", icon: Server },
  { to: "/conformite", label: "2. Conformité", icon: ShieldCheck },
  { to: "/patches", label: "3. Patches", icon: Package },
  { to: "/executions", label: "4. Exécutions", icon: PlayCircle },
  { to: "/approbations", label: "5. Approbations", icon: CheckSquare },
  { to: "/blacklists", label: "6. Blacklist", icon: Ban },
  { to: "/rapports", label: "7. Rapports", icon: FileBarChart2 },
  { to: "/utilisateurs", label: "8. Utilisateurs", icon: Users },
  { to: "/parametres", label: "9. Paramètres", icon: Settings },
  { to: "/logs", label: "10. Logs d'audit", icon: ScrollText },
  { to: "/connexion-ad", label: "11. Connexion AD", icon: Network },
] as const;

export function Sidebar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <aside className="hidden md:flex w-64 shrink-0 flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex items-center gap-3 px-5 py-5 border-b border-white/10">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sidebar-active">
          <ShieldHalf className="h-5 w-5 text-white" />
        </div>
        <div>
          <div className="font-semibold tracking-tight">SecPatchOps</div>
          <div className="text-xs text-sidebar-muted">Plateforme de Gestion des Patches</div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {items.map((it) => {
          const active = it.to === "/" ? pathname === "/" : pathname.startsWith(it.to);
          const Icon = it.icon;
          return (
            <Link
              key={it.to}
              to={it.to}
              className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors ${
                active
                  ? "bg-sidebar-active text-white shadow-sm"
                  : "text-sidebar-foreground/85 hover:bg-white/5"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{it.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="m-3 rounded-lg bg-sidebar-deep p-4 text-sm">
        <div className="flex items-center gap-2 mb-1">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-70" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-green-400" />
          </span>
          <span className="font-medium">Connecté à DC01</span>
        </div>
        <div className="text-xs text-sidebar-muted mb-3">LDAPS (636)</div>
        <Link
          to="/login"
          className="w-full inline-flex items-center justify-center gap-2 rounded-md border border-white/30 px-3 py-1.5 text-xs hover:bg-white/10"
        >
          <LogOut className="h-3.5 w-3.5" /> Se déconnecter
        </Link>
      </div>
    </aside>
  );
}
