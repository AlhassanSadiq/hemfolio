import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { tailors } from "@/lib/db";
import { Shell } from "@/components/shell";
import { ClientForm } from "@/components/forms";
export default async function NewClient() {
  const user = await requireUser(true);
  return (
    <Shell user={user}>
      <Link className="back-link" href="/">
        ← Client directory
      </Link>
      <div className="page-heading">
        <div>
          <span className="eyebrow">A NEW RELATIONSHIP, A PERFECT FIT</span>
          <h1>
            New client<span className="gold">.</span>
          </h1>
          <p>Start with the details. Create something exceptional.</p>
        </div>
      </div>
      <ClientForm tailors={await tailors()} />
    </Shell>
  );
}
