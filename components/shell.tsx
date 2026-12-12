import Link from "next/link";
import {
  LayoutDashboard,
  Users,
  Settings,
  LogOut,
  Scissors,
  ShieldCheck,
} from "lucide-react";
import { logout } from "@/lib/actions";
import type { User } from "@/lib/db";
import { SyncRecords } from "./sync-records";
import { MobileNav } from "./mobile-nav";
import { InstallApp } from "./install-app";
export function Shell({
  user,
  children,
  active = "clients",
}: {
  user: User;
  children: React.ReactNode;
  active?: string;
}) {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link href="/" className="brand">
          <img src="/logo-transparent.png" alt="HEMFOLIO" />
          <span>BESPOKE TAILORING HOUSE</span>
        </Link>
        <div className="nav-label">WORKSPACE</div>
        <nav aria-label="Desktop navigation">
          <Link className={active === "clients" ? "active" : ""} href="/">
            <LayoutDashboard size={19} /> Client directory
          </Link>
          {user.role === "admin" && (
            <Link className={active === "team" ? "active" : ""} href="/team">
              <Users size={19} /> Your tailors
            </Link>
          )}
          <Link
            className={active === "settings" ? "active" : ""}
            href="/settings"
          >
            <Settings size={19} /> Settings
          </Link>
        </nav>
        <div className="sidebar-note">
          <Scissors size={27} />
          <p>
            Measure twice,
            <br />
            cut once.
          </p>
          <span>HEMFOLIO ATELIER</span>
        </div>
        <div className="mobile-refresh">
          <SyncRecords automatic={false} />
        </div>
        <div className="profile">
          <div className="avatar">{user.name.slice(0, 1)}</div>
          <div>
            <strong>{user.name}</strong>
            <small>{user.role === "admin" ? "Administrator" : "Tailor"}</small>
          </div>
          <form action={logout}>
            <button className="icon-button" aria-label="Sign out">
              <LogOut size={18} />
            </button>
          </form>
        </div>
      </aside>
      <div className="main-wrap">
        <header className="topbar">
          <span>HEMFOLIO STUDIO</span>
          <div>
            <SyncRecords
              automatic={user.role === "tailor" && active === "clients"}
            />
            <ShieldCheck size={15} />{" "}
            {user.role === "admin" ? "Admin workspace" : "Tailor workspace"}
          </div>
        </header>
        <main>{children}</main>
        <footer className="site-footer">
          <span>© {new Date().getFullYear()} HEMFOLIO · Made to measure.</span>
          <InstallApp />
        </footer>
      </div>
      <MobileNav admin={user.role === "admin"} />
    </div>
  );
}
