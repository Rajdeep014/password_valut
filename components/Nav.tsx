import Link from "next/link";
import { cookies } from "next/headers";
import { verifyJwt } from "@/utils/jwt";
import ThemeToggle from "@/components/ThemeToggle";

export default function Nav() {
  const token = cookies().get("auth")?.value || "";
  const user = token ? verifyJwt(token) : null;
  return (
    <nav className="row" style={{ gap: 12, alignItems: "center", marginLeft: "auto" }}>
      <Link className="btn secondary" href="/" aria-label="Home">🏠 Home</Link>
      {user && (
        <Link className="btn secondary" href="/vault" aria-label="Vault">🔐 Vault</Link>
      )}
      <div style={{ flex: 1 }} />
      {user ? (
        <form action="/api/auth/logout" method="post" style={{ margin: 0 }}>
          <button className="btn danger" type="submit" aria-label="Logout">🚪 Logout</button>
        </form>
      ) : (
        <>
          <Link className="btn" href="/login" aria-label="Login">🔑 Login</Link>
          <Link className="btn secondary" href="/register" aria-label="Register">📝 Register</Link>
        </>
      )}
      <ThemeToggle />
    </nav>
  );
}

