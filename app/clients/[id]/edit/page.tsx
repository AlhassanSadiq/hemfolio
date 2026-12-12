import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { findClient, tailors } from "@/lib/db";
import { Shell } from "@/components/shell";
import { ClientForm } from "@/components/forms";
export default async function EditClient({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser(true);
  const { id } = await params;
  const client = await findClient(user, id);
  if (!client) notFound();
  return (
    <Shell user={user}>
      <Link className="back-link" href={`/clients/${id}`}>
        ← Client profile
      </Link>
      <div className="page-heading">
        <div>
          <span className="eyebrow">REFINE THE DETAILS</span>
          <h1>
            Edit client<span className="gold">.</span>
          </h1>
          <p>Keep measurements and assignments up to date.</p>
        </div>
      </div>
      <ClientForm client={client} tailors={await tailors()} />
    </Shell>
  );
}
