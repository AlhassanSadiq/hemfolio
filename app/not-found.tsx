import Link from "next/link";
export default function NotFound() {
  return (
    <main className="error-page">
      <span className="eyebrow">HEMFOLIO</span>
      <h1>Record unavailable.</h1>
      <p>This record does not exist or is not assigned to your account.</p>
      <Link href="/" className="button">
        Return to workspace
      </Link>
    </main>
  );
}
