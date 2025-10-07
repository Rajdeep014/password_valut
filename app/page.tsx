import Link from "next/link";

export default function HomePage() {
  return (
    <div className="col" style={{ gap: 20 }}>
      <p style={{ fontSize: 18, color: "var(--muted)" }}>
        Fast, simple, privacy-first password vault. Your secrets are encrypted in your browser before they ever touch the server.
      </p>
      <div className="card">
        <ul>
          <li>Generate strong passwords with one click</li>
          <li>Client-side AES-GCM encryption</li>
          <li>Search, tags, and quick copy with auto-clear</li>
        </ul>
      </div>
      <div className="row" style={{ gap: 12 }}>
        <Link className="btn" href="/register">Get Started</Link>
        <Link className="btn secondary" href="/login">I already have an account</Link>
      </div>
    </div>
  );
}

