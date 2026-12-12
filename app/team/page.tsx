import { requireUser } from "@/lib/auth";
import { tailors } from "@/lib/db";
import { toggleTailor } from "@/lib/actions";
import { Shell } from "@/components/shell";
import { TailorForm } from "@/components/forms";
export default async function Team() {
  const user = await requireUser(true);
  const team = await tailors();
  return (
    <Shell user={user} active="team">
      <div className="page-heading">
        <div>
          <span className="eyebrow">TAILORING TEAM</span>
          <h1>
            Your tailors<span className="gold">.</span>
          </h1>
          <p>Manage tailor accounts and client record access.</p>
        </div>
      </div>
      <div className="team-grid">
        <section className="panel">
          <h2>
            Studio team <span className="badge">{team.length}</span>
          </h2>
          {!team.length && (
            <p className="muted">Add your first tailor using the form.</p>
          )}
          {team.map((t) => (
            <div className="team-row" key={t.id}>
              <div className="avatar">{t.name[0]}</div>
              <div>
                <strong>{t.name}</strong>
                <small>{t.email}</small>
                <small>{t.active ? "Active account" : "Access disabled"}</small>
              </div>
              <form action={toggleTailor}>
                <input type="hidden" name="id" value={t.id} />
                <button className="text-button">
                  {t.active ? "Disable" : "Enable"}
                </button>
              </form>
            </div>
          ))}
        </section>
        <section className="panel">
          <span className="eyebrow">GROW YOUR TEAM</span>
          <h2>Add a tailor</h2>
          <TailorForm />
        </section>
      </div>
    </Shell>
  );
}
