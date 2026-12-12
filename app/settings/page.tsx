import { requireUser } from "@/lib/auth";
import { Shell } from "@/components/shell";
import { PasswordForm } from "@/components/forms";
export default async function Settings() {
  const user = await requireUser();
  return (
    <Shell user={user} active="settings">
      <div className="page-heading">
        <div>
          <span className="eyebrow">ACCOUNT</span>
          <h1>
            Settings<span className="gold">.</span>
          </h1>
          <p>Manage your profile and password.</p>
        </div>
      </div>
      <div className="team-grid">
        <section className="panel">
          <h2>Your account</h2>
          <dl className="measurement-list">
            <div>
              <dt>Name</dt>
              <dd>{user.name}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>{user.email}</dd>
            </div>
            <div>
              <dt>Role</dt>
              <dd>{user.role}</dd>
            </div>
          </dl>
        </section>
        <section className="panel">
          <h2>Change password</h2>
          <PasswordForm />
        </section>
      </div>
    </Shell>
  );
}
