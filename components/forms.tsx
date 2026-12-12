"use client";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import {
  login,
  saveClient,
  createTailor,
  changePassword,
  type FormState,
} from "@/lib/actions";
import { groups, keyFor } from "@/lib/measurements";
import type { Client, User } from "@/lib/db";
export function Submit({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button className="button" disabled={pending}>
      {pending ? "Please wait…" : children}
    </button>
  );
}
function Message({ state, success }: { state: FormState; success?: string }) {
  return (
    <div aria-live="polite">
      {state.error ? (
        <p className="error" role="alert">
          {state.error}
        </p>
      ) : success || state.success ? (
        <p className="success">{success || state.success}</p>
      ) : null}
    </div>
  );
}
export function LoginForm() {
  const [state, action] = useActionState(login, {});
  return (
    <form action={action}>
      <label>
        Email address
        <input
          name="email"
          type="email"
          autoComplete="username"
          required
          placeholder="you@example.com"
        />
      </label>
      <label>
        Password
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          maxLength={256}
          placeholder="Enter your password"
        />
      </label>
      <Message state={state} />
      <Submit>Sign in</Submit>
    </form>
  );
}
export function ClientForm({
  client,
  tailors,
}: {
  client?: Client;
  tailors: User[];
}) {
  const [state, action] = useActionState(saveClient, {});
  const measurements = JSON.parse(client?.measurements || "{}");
  return (
    <form action={action} className="client-form">
      <input type="hidden" name="id" value={client?.id || ""} />
      <section className="panel">
        <div className="section-title">
          <span className="step">01</span>
          <div>
            <h2>Client details</h2>
            <p>Contact details and tailor assignment.</p>
          </div>
        </div>
        <div className="fields">
          <label>
            Full name <span className="gold">*</span>
            <input
              name="name"
              required
              maxLength={120}
              defaultValue={client?.name}
              placeholder="Client’s full name"
            />
          </label>
          <label>
            Phone number
            <input
              name="phone"
              type="tel"
              maxLength={40}
              defaultValue={client?.phone}
              placeholder="+234…"
            />
          </label>
          <label>
            Assigned tailor
            <select name="tailor_id" defaultValue={client?.tailor_id || ""}>
              <option value="">Unassigned</option>
              {tailors
                .filter((t) => t.active)
                .map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
            </select>
          </label>
          <label>
            Measurement unit
            <select name="unit" defaultValue={client?.unit || "in"}>
              <option value="in">Inches (in)</option>
              <option value="cm">Centimetres (cm)</option>
            </select>
          </label>
        </div>
        <p className="hint">
          Only the assigned tailor and admins can access this record. Changing
          units does not convert existing numbers.
        </p>
      </section>
      {groups.map((group, i) => (
        <section className="panel" key={group.name}>
          <div className="section-title">
            <span className="step">0{i + 2}</span>
            <div>
              <h2>{group.name}</h2>
              <p>Record measurements in the selected unit.</p>
            </div>
          </div>
          <div className="measure-fields">
            {group.fields.map((field) => (
              <label key={field}>
                {field}
                <input
                  name={keyFor(field)}
                  type="number"
                  min="0.01"
                  max="500"
                  step="0.01"
                  placeholder="—"
                  defaultValue={measurements[keyFor(field)]}
                />
              </label>
            ))}
          </div>
        </section>
      ))}
      <section className="panel">
        <h2>Fitting notes</h2>
        <label className="sr-only" htmlFor="notes">
          Fitting notes
        </label>
        <textarea
          id="notes"
          name="notes"
          maxLength={3000}
          rows={4}
          defaultValue={client?.notes}
          placeholder="Fit preferences, fabric notes, and special requests…"
        />
      </section>
      <Message state={state} />
      <div className="form-footer">
        <p>Keep every detail. Craft every fit.</p>
        <Submit>
          {client ? "Save changes" : "Save client"} <span>↗</span>
        </Submit>
      </div>
    </form>
  );
}
export function TailorForm() {
  const [state, action] = useActionState(createTailor, {});
  return (
    <form action={action}>
      <label>
        Full name
        <input name="name" required maxLength={120} />
      </label>
      <label>
        Email address
        <input name="email" type="email" required autoComplete="off" />
      </label>
      <label>
        Initial password
        <input
          name="password"
          type="password"
          minLength={12}
          maxLength={256}
          required
          autoComplete="new-password"
        />
      </label>
      <p className="hint">
        At least 12 characters. Share credentials privately. Tailors can change
        their password in Settings.
      </p>
      <Message state={state} />
      <Submit>Create tailor account ↗</Submit>
    </form>
  );
}
export function PasswordForm() {
  const [state, action] = useActionState(changePassword, {});
  return (
    <form action={action}>
      <label>
        Current password
        <input
          name="current"
          type="password"
          autoComplete="current-password"
          required
          maxLength={256}
        />
      </label>
      <label>
        New password
        <input
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={12}
          maxLength={256}
          required
        />
      </label>
      <Message state={state} />
      <Submit>Update password</Submit>
      <p className="hint">
        Updating your password signs out your other devices.
      </p>
    </form>
  );
}
