import Link from "next/link";
import {
  Plus,
  Search,
  ArrowUpRight,
  Scissors,
  Users,
  UserCheck,
  Ruler,
} from "lucide-react";
import { requireUser } from "@/lib/auth";
import { listClients } from "@/lib/db";
import { Shell } from "@/components/shell";
export const dynamic = "force-dynamic";
export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const user = await requireUser();
  const { q = "" } = await searchParams;
  const clients = await listClients(user, q);
  const all = q ? await listClients(user) : clients;
  return (
    <Shell user={user}>
      <div className="page-heading">
        <div>
          <span className="eyebrow">CLIENT DIRECTORY</span>
          <h1>
            {user.role === "admin"
              ? "Client directory"
              : "Assigned clients"}
            <span className="gold">.</span>
          </h1>
          <p>Client profiles, measurements, and assigned tailors.</p>
        </div>
        {user.role === "admin" && (
          <Link className="button" href="/clients/new">
            <Plus size={18} /> New client
          </Link>
        )}
      </div>
      <section className="stats">
        <div>
          <span>
            Total clients <Users size={18} />
          </span>
          <strong>{all.length.toString().padStart(2, "0")}</strong>
          <small>
            {user.role === "admin" ? "In your studio" : "Assigned to you"}
          </small>
        </div>
        <div>
          <span>
            {user.role === "admin" ? "Assigned clients" : "Measurement records"}{" "}
            <UserCheck size={18} />
          </span>
          <strong>
            {all
              .filter((c) =>
                user.role === "admin"
                  ? c.tailor_id
                  : Object.keys(JSON.parse(c.measurements)).length,
              )
              .length.toString()
              .padStart(2, "0")}
          </strong>
          <small>
            {user.role === "admin"
              ? "Connected to your team"
              : "Ready for your craft"}
          </small>
        </div>
        <div className="quote-stat">
          <Scissors size={28} />
          <p>
            “Measure with care,
            <br />
            <em>tailor with precision.</em>”
          </p>
          <small>HEMFOLIO ATELIER</small>
        </div>
      </section>
      <section className="directory panel">
        <div className="directory-header">
          <div>
            <h2>
              {q ? "Search results" : "All clients"}{" "}
              <span className="badge">{clients.length}</span>
            </h2>
            <p>
              {user.role === "admin"
                ? "A considered approach to every client."
                : "Private records shared with you by your administrator."}
            </p>
          </div>
          <form className="search" role="search">
            <Search size={18} />
            <label className="sr-only" htmlFor="search">
              Search clients
            </label>
            <input
              id="search"
              name="q"
              defaultValue={q}
              placeholder="Search name or phone…"
            />
            <button className="text-button" type="submit">
              Search
            </button>
          </form>
        </div>
        {clients.length ? (
          <>
            <div className="table-head">
              <span>CLIENT</span>
              <span>ASSIGNED TAILOR</span>
              <span>LAST UPDATED</span>
              <span />
            </div>
            <div className="client-list">
              {clients.map((c) => (
                <Link
                  key={c.id}
                  href={`/clients/${c.id}`}
                  className="client-row"
                >
                  <div className="client-identity">
                    <div className="avatar client-avatar">
                      {c.name
                        .split(" ")
                        .map((s) => s[0])
                        .slice(0, 2)
                        .join("")}
                    </div>
                    <div>
                      <strong>{c.name}</strong>
                      <small>{c.phone || "No phone added"}</small>
                    </div>
                  </div>
                  <span
                    className={
                      c.tailor_id ? "assignment" : "assignment unassigned"
                    }
                  >
                    <span className="status-dot" />
                    {c.tailor_name || "Unassigned"}
                  </span>
                  <time>
                    {new Date(
                      c.updated_at.replace(" ", "T") + "Z",
                    ).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                      timeZone: "Africa/Lagos",
                    })}
                  </time>
                  <ArrowUpRight size={19} />
                </Link>
              ))}
            </div>
          </>
        ) : (
          <div className="empty">
            <div className="empty-icon">
              <Ruler size={31} />
            </div>
            <h3>
              {q
                ? "No matching clients"
                : user.role === "admin"
                  ? "Your next perfect fit starts here."
                  : "Your workspace is ready."}
            </h3>
            <p>
              {q
                ? "Try another name or phone number."
                : user.role === "admin"
                  ? "Add your first client and keep every measurement in one place."
                  : "Clients assigned to you will appear here with their measurements."}
            </p>
            {user.role === "admin" && !q && (
              <Link className="text-button" href="/clients/new">
                Add your first client <ArrowUpRight size={16} />
              </Link>
            )}
          </div>
        )}
        <div className="directory-footer">
          <span>
            {clients.length} {clients.length === 1 ? "client" : "clients"}
            {q ? " found" : " in your directory"}
          </span>
          <span>
            <LockIcon /> Private & secure
          </span>
        </div>
      </section>
    </Shell>
  );
}
function LockIcon() {
  return <span aria-hidden="true">◇</span>;
}
