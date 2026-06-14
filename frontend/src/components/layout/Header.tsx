import { Bell, LogOut, Moon, Sun, Settings, Menu, User } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useTheme } from "@/lib/theme";
import { clearToken, getStoredUser } from "@/lib/auth/token";

export function Header({ title }: { title: string }) {
  const { theme, toggle } = useTheme();
  const user = getStoredUser();
  const logout = () => {
    clearToken();
    window.location.href = "/login";
  };
  return (
    <header className="flex items-center justify-between border-b bg-card px-6 py-3">
      <div className="flex items-center gap-3">
        <button className="md:hidden rounded-md p-2 hover:bg-muted">
          <Menu className="h-5 w-5 text-primary" />
        </button>
        <h1 className="text-xl font-semibold text-primary">{title}</h1>
      </div>
      <div className="flex items-center gap-4">
        <Link to="/notifications" className="relative rounded-md p-2 hover:bg-muted">
          <Bell className="h-5 w-5 text-primary" />
          <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-info text-[10px] font-semibold text-info-foreground">
            !
          </span>
        </Link>
        <button
          onClick={toggle}
          aria-label="Basculer le thème"
          className="rounded-md p-2 hover:bg-muted"
        >
          {theme === "dark" ? (
            <Sun className="h-5 w-5 text-warning" />
          ) : (
            <Moon className="h-5 w-5 text-muted-foreground" />
          )}
        </button>
        <Link to="/parametres" className="rounded-md p-2 hover:bg-muted">
          <Settings className="h-5 w-5 text-muted-foreground" />
        </Link>
        <button onClick={logout} className="rounded-md p-2 hover:bg-muted" title="Deconnexion">
          <LogOut className="h-5 w-5 text-muted-foreground" />
        </button>
        <div className="flex items-center gap-3 pl-3 border-l">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <User className="h-4 w-4" />
          </div>
          <div className="hidden sm:block leading-tight">
            <div className="text-sm font-medium text-primary">{user?.login || user?.email || "Invite"}</div>
            <div className="text-xs text-info">{user?.role || "Non connecte"}</div>
          </div>
        </div>
      </div>
    </header>
  );
}
