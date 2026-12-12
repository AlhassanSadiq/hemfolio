import Link from "next/link";
import { notFound } from "next/navigation";
import { Pencil, Phone, UserCheck, Ruler } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { findClient } from "@/lib/db";
import { Shell } from "@/components/shell";
import { groups, keyFor } from "@/lib/measurements";
export default async function ClientDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const client = await findClient(user, id);
  if (!client) notFound();
  const measurements = JSON.parse(client.measurements);
  return (
    <Shell user={user}>
      <Link className="back-link" href="/">
        ← Client directory
      </Link>
      <div className="page-heading">
        <div>
          <span className="eyebrow">CLIENT PROFILE</span>
          <h1>
            {client.name}
            <span className="gold">.</span>
          </h1>
          <p>Measured with care. Made with confidence.</p>
        </div>
        {user.role === "admin" && (
          <Link className="button" href={`/clients/${id}/edit`}>
            <Pencil size={16} /> Edit client
          </Link>
        )}
      </div>
      <section className="profile-strip panel">
        <span>
          <Phone size={18} />
          {client.phone || "No phone added"}
        </span>
        <span>
          <UserCheck size={18} />
          {client.tailor_name || "Awaiting assignment"}
        </span>
        <span>
          <Ruler size={18} />
          {client.unit === "in" ? "Inches" : "Centimetres"}
        </span>
      </section>
      <div className="detail-grid">
        {groups.map((group) => (
          <section className="panel" key={group.name}>
            <span className="eyebrow">MEASUREMENTS</span>
            <h2>{group.name}</h2>
            <dl className="measurement-list">
              {group.fields.map((field) => (
                <div key={field}>
                  <dt>{field}</dt>
                  <dd>
                    {measurements[keyFor(field)] ?? "—"}{" "}
                    {measurements[keyFor(field)] && (
                      <small>{client.unit}</small>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
      <section className="panel notes">
        <span className="eyebrow">THE FINISHING TOUCHES</span>
        <h2>Fitting notes</h2>
        <p>{client.notes || "No fitting notes have been added yet."}</p>
      </section>
    </Shell>
  );
}
