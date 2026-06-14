import type { ReactNode } from "react";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";

export function AppShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header title={title} />
        <main className="flex-1 p-6 space-y-6">{children}</main>
        <footer className="py-4 text-center text-xs text-muted-foreground">
          © 2024 SecPatchOps - Tous droits réservés.
        </footer>
      </div>
    </div>
  );
}
