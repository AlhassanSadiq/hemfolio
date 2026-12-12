import { currentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/forms";
import { InstallApp } from "@/components/install-app";
export const dynamic = "force-dynamic";
export default async function Login() {
  if (await currentUser()) redirect("/");
  return (
    <div className="studio-login">
      <section className="studio-hero" aria-label="HEMFOLIO atelier">
        <div className="studio-brand">
          <img
            src="/logo-transparent.png"
            alt="HEMFOLIO"
            width={200}
            height={145}
          />
          <span>BESPOKE TAILORING HOUSE</span>
        </div>
        <div className="studio-hero-copy">
          <span className="eyebrow">CLIENT &amp; MEASUREMENT LEDGER</span>
          <h1>
            Tailoring records,
            <br />
            <em>kept in order.</em>
          </h1>
          <p>
            Private client profiles, body measurements, and tailor assignments
            for the HEMFOLIO workshop.
          </p>
        </div>
        <div className="studio-hero-footer">
          <span>HEMFOLIO ATELIER</span>
          <span>INTERNAL WORKSPACE</span>
        </div>
      </section>
      <section className="studio-entry">
        <div className="studio-mobile-brand">
          <img
            src="/logo-transparent.png"
            alt="HEMFOLIO"
            width={160}
            height={115}
          />
        </div>
        <div className="login-card studio-login-card">
          <span className="eyebrow">HEMFOLIO WORKSPACE</span>
          <h2>Sign in</h2>
          <p className="intro">
            Use your studio email and password to access client records.
          </p>
          <LoginForm />
          <p className="help-copy">
            Need an account? <span>Contact your studio administrator.</span>
          </p>
        </div>
        <div className="studio-entry-footer">
          <span>© {new Date().getFullYear()} HEMFOLIO</span>
          <InstallApp />
        </div>
      </section>
    </div>
  );
}
